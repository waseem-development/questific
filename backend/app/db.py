import json
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

DEFAULT_DB_PATH = Path(__file__).resolve().parents[1] / "questific.db"


def get_db_path() -> Path:
    return Path(os.getenv("DB_PATH", str(DEFAULT_DB_PATH)))


def _connect() -> sqlite3.Connection:
    path = get_db_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(path, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db() -> None:
    with _connect() as conn:
        conn.execute("PRAGMA journal_mode = WAL;")
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL UNIQUE,
                name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                topic TEXT NOT NULL,
                provider TEXT NOT NULL,
                model TEXT,
                report TEXT NOT NULL,
                feedback TEXT NOT NULL,
                score INTEGER NOT NULL,
                sources_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
            """
        )


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def create_user(email: str, name: str, password_hash: str) -> dict:
    created_at = _now()
    with _connect() as conn:
        cur = conn.execute(
            "INSERT INTO users (email, name, password_hash, created_at) VALUES (?, ?, ?, ?)",
            (email.lower().strip(), name.strip(), password_hash, created_at),
        )
        return {"id": cur.lastrowid, "email": email.lower().strip(), "name": name.strip(), "created_at": created_at}


def get_user_by_email(email: str) -> dict | None:
    with _connect() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email.lower().strip(),)).fetchone()
        return dict(row) if row else None


def get_user_by_id(user_id: int) -> dict | None:
    with _connect() as conn:
        row = conn.execute(
            "SELECT id, email, name, created_at FROM users WHERE id = ?", (user_id,)
        ).fetchone()
        return dict(row) if row else None


def _row_to_report(row: sqlite3.Row, include_body: bool = True) -> dict:
    item = {
        "id": row["id"],
        "topic": row["topic"],
        "provider": row["provider"],
        "model": row["model"],
        "score": row["score"],
        "created_at": row["created_at"],
    }
    if include_body:
        item["report"] = row["report"]
        item["feedback"] = row["feedback"]
        item["sources"] = json.loads(row["sources_json"])
    return item


def save_report(
    user_id: int,
    topic: str,
    provider: str,
    model: str | None,
    report: str,
    feedback: str,
    score: int,
    sources: list[str],
) -> dict:
    created_at = _now()
    with _connect() as conn:
        cur = conn.execute(
            """
            INSERT INTO reports (user_id, topic, provider, model, report, feedback, score, sources_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (user_id, topic, provider, model, report, feedback, score, json.dumps(sources), created_at),
        )
        return {
            "id": cur.lastrowid,
            "topic": topic,
            "provider": provider,
            "model": model,
            "report": report,
            "feedback": feedback,
            "score": score,
            "sources": sources,
            "created_at": created_at,
        }


def list_reports(user_id: int, limit: int = 50) -> list[dict]:
    with _connect() as conn:
        rows = conn.execute(
            """
            SELECT id, topic, provider, model, score, created_at
            FROM reports WHERE user_id = ? ORDER BY id DESC LIMIT ?
            """,
            (user_id, limit),
        ).fetchall()
        return [_row_to_report(r, include_body=False) for r in rows]


def get_report(user_id: int, report_id: int) -> dict | None:
    with _connect() as conn:
        row = conn.execute(
            "SELECT * FROM reports WHERE id = ? AND user_id = ?", (report_id, user_id)
        ).fetchone()
        return _row_to_report(row, include_body=True) if row else None


def delete_report(user_id: int, report_id: int) -> bool:
    with _connect() as conn:
        cur = conn.execute(
            "DELETE FROM reports WHERE id = ? AND user_id = ?", (report_id, user_id)
        )
        return cur.rowcount > 0
