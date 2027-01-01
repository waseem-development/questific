import json
import os
import queue
import re
import threading
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse, StreamingResponse
from pydantic import BaseModel, Field

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

from .auth import get_current_user, router as auth_router
from .db import delete_report, get_report, init_db, list_reports, save_report
from .research.pipeline import run_research_pipeline


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(title="Questific API", version="1.0.0", lifespan=lifespan)

origins = [
    o.strip()
    for o in os.getenv("FRONTEND_ORIGINS", "http://localhost:3000").split(",")
    if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)


class ResearchRequest(BaseModel):
    topic: str = Field(min_length=3, max_length=300)
    provider: Literal["openai", "gemini", "groq"] | None = None
    model: str | None = Field(default=None, max_length=100)
    max_revisions: int = Field(default=1, ge=0, le=2)


def _active_provider(req_provider: str | None) -> str:
    return (req_provider or os.getenv("LLM_PROVIDER", "gemini")).strip().lower()


def _markdown_to_plain_text(md: str) -> str:
    text = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r"\1 (\2)", md)
    text = re.sub(r"^#{1,6}\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"\*\*([^*]+)\*\*", r"\1", text)
    return text


def _safe_filename(topic: str, ext: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", topic.lower()).strip("-")[:50] or "report"
    return f"questific-{slug}.{ext}"


@app.get("/health")
def health():
    return {
        "status": "ok",
        "providers": {
            "openai": bool(os.getenv("OPENAI_API_KEY", "").strip()),
            "gemini": bool(os.getenv("GOOGLE_API_KEY", "").strip()),
            "groq": bool(os.getenv("GROQ_API_KEY", "").strip()),
            "tavily": bool(os.getenv("TAVILY_API_KEY", "").strip()),
        },
    }


@app.post("/research")
def research(body: ResearchRequest, user: dict = Depends(get_current_user)):
    provider = _active_provider(body.provider)
    try:
        result = run_research_pipeline(
            body.topic,
            max_revisions=body.max_revisions,
            provider=provider,
            model=body.model,
            verbose=False,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Research pipeline failed: {e}")

    if not result.get("report"):
        raise HTTPException(status_code=404, detail="No usable sources found for this topic.")

    return save_report(
        user_id=user["id"],
        topic=result["topic"],
        provider=provider,
        model=body.model,
        report=result["report"],
        feedback=result["feedback"],
        score=result["score"],
        sources=result["sources"],
    )


@app.post("/research/stream")
def research_stream(body: ResearchRequest, user: dict = Depends(get_current_user)):
    provider = _active_provider(body.provider)
    events: queue.Queue = queue.Queue()

    def worker():
        try:
            result = run_research_pipeline(
                body.topic,
                max_revisions=body.max_revisions,
                provider=provider,
                model=body.model,
                on_progress=lambda step, msg: events.put(("step", {"step": step, "message": msg})),
                verbose=False,
            )
            if not result.get("report"):
                events.put(("error", {"detail": "No usable sources found for this topic."}))
                return
            saved = save_report(
                user_id=user["id"],
                topic=result["topic"],
                provider=provider,
                model=body.model,
                report=result["report"],
                feedback=result["feedback"],
                score=result["score"],
                sources=result["sources"],
            )
            events.put(("done", saved))
        except Exception as e:
            events.put(("error", {"detail": str(e)}))
        finally:
            events.put((None, None))

    threading.Thread(target=worker, daemon=True).start()

    def event_stream():
        while True:
            event_name, payload = events.get()
            if event_name is None:
                break
            yield f"event: {event_name}\ndata: {json.dumps(payload)}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.get("/reports")
def reports_list(limit: int = Query(default=50, ge=1, le=200), user: dict = Depends(get_current_user)):
    return {"reports": list_reports(user["id"], limit=limit)}


@app.get("/reports/{report_id}")
def reports_get(report_id: int, user: dict = Depends(get_current_user)):
    report = get_report(user["id"], report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
    return report


@app.delete("/reports/{report_id}")
def reports_delete(report_id: int, user: dict = Depends(get_current_user)):
    if not delete_report(user["id"], report_id):
        raise HTTPException(status_code=404, detail="Report not found.")
    return {"ok": True}


@app.get("/reports/{report_id}/export")
def reports_export(
    report_id: int,
    format: Literal["md", "txt"] = Query(default="md"),
    user: dict = Depends(get_current_user),
):
    report = get_report(user["id"], report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
    content = report["report"] if format == "md" else _markdown_to_plain_text(report["report"])
    media_type = "text/markdown; charset=utf-8" if format == "md" else "text/plain; charset=utf-8"
    return PlainTextResponse(
        content=content + "\n",
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{_safe_filename(report["topic"], format)}"'},
    )
