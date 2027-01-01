import os
import re
import sqlite3
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import APIRouter, Cookie, Depends, Header, HTTPException, Response, status
from pydantic import BaseModel, Field, field_validator

from .db import create_user, get_user_by_email, get_user_by_id

router = APIRouter(prefix="/auth", tags=["auth"])

COOKIE_NAME = "questific_token"
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _jwt_secret() -> str:
    secret = os.getenv("JWT_SECRET_KEY", "").strip()
    if not secret:
        raise RuntimeError("JWT_SECRET_KEY is not set in environment.")
    return secret


def _expire_hours() -> int:
    return int(os.getenv("ACCESS_TOKEN_EXPIRE_HOURS", "24"))


def _cookie_secure() -> bool:
    return os.getenv("COOKIE_SECURE", "false").strip().lower() == "true"


def hash_password(password: str) -> str:
    raw = password.encode("utf-8")
    if len(raw) > 72:
        raise HTTPException(status_code=400, detail="Password must be 72 bytes or fewer.")
    return bcrypt.hashpw(raw, bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    raw = password.encode("utf-8")
    if len(raw) > 72:
        return False
    return bcrypt.checkpw(raw, password_hash.encode("utf-8"))


def create_access_token(user_id: int) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": now + timedelta(hours=_expire_hours()),
    }
    return jwt.encode(payload, _jwt_secret(), algorithm="HS256")


def _set_auth_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=_cookie_secure(),
        max_age=_expire_hours() * 3600,
        path="/",
    )


def get_current_user(
    authorization: str | None = Header(default=None),
    questific_token: str | None = Cookie(default=None),
) -> dict:
    token = questific_token
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated.")

    try:
        payload = jwt.decode(token, _jwt_secret(), algorithms=["HS256"])
        user_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token.")

    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found.")
    return user


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=8, max_length=72)

    @field_validator("email")
    @classmethod
    def check_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not EMAIL_RE.match(value):
            raise ValueError("Invalid email address.")
        return value


class LoginRequest(BaseModel):
    email: str
    password: str


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(body: RegisterRequest, response: Response):
    try:
        user = create_user(body.email, body.name, hash_password(body.password))
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="Email is already registered.")
    token = create_access_token(user["id"])
    _set_auth_cookie(response, token)
    return {"user": user, "access_token": token, "token_type": "bearer"}


@router.post("/login")
def login(body: LoginRequest, response: Response):
    user = get_user_by_email(body.email)
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")
    public_user = {k: user[k] for k in ("id", "email", "name", "created_at")}
    token = create_access_token(user["id"])
    _set_auth_cookie(response, token)
    return {"user": public_user, "access_token": token, "token_type": "bearer"}


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(key=COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return {"user": user}


@router.get("/session")
def session(
    authorization: str | None = Header(default=None),
    questific_token: str | None = Cookie(default=None),
):
    try:
        return {"authenticated": True, "user": get_current_user(authorization, questific_token)}
    except HTTPException:
        return {"authenticated": False, "user": None}
