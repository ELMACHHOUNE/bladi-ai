"""Streaming and non-streaming chat endpoints."""

from __future__ import annotations

import asyncio
import json
import logging
from collections.abc import AsyncIterator

from fastapi import APIRouter, Depends, Query, Request, Response
from fastapi.responses import StreamingResponse

from app.core.config import get_settings
from app.core.errors import AppError
from app.core.ratelimit import limiter
from app.dependencies import get_llm_service
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.catalog import require_entry
from app.services.chat_service import build_upstream_messages
from app.services.llm_types import LLMService

logger = logging.getLogger(__name__)
router = APIRouter(tags=["chat"])


def _sse(event: str, data: dict[str, object]) -> str:
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    return f"event: {event}\ndata: {payload}\n\n"


def _validate_budget(payload: ChatRequest) -> None:
    settings = get_settings()
    if len(payload.message) > settings.max_message_chars:
        raise AppError(
            status_code=422,
            code="message_too_long",
            message=f"Please keep your message under {settings.max_message_chars} characters.",
        )
    if len(payload.history) > settings.max_history_messages:
        raise AppError(
            status_code=422,
            code="history_too_long",
            message=(
                "Conversations can include at most "
                f"{settings.max_history_messages} prior turns."
            ),
        )
    total_history = sum(len(item.content) for item in payload.history)
    if total_history > settings.max_history_chars:
        raise AppError(
            status_code=422,
            code="history_too_large",
            message="The conversation history is too large. Start a new conversation.",
        )


@router.post(
    "/chat",
    summary="Talk to a city guide (SSE stream by default)",
    response_model=None,
)
@limiter.limit(lambda: get_settings().chat_rate_limit)
async def chat(
    request: Request,
    response: Response,
    payload: ChatRequest,
    stream: bool = Query(default=True),
    service: LLMService = Depends(get_llm_service),
):
    _validate_budget(payload)
    entry = require_entry(payload.city_id)
    settings = get_settings()
    messages = build_upstream_messages(
        entry,
        payload.language,
        payload.message,
        payload.history,
        max_history_messages=settings.max_history_messages,
        max_history_chars=settings.max_history_chars,
    )

    if not stream:
        completion = await service.complete(messages)
        return ChatResponse(
            reply=completion.text,
            city_id=payload.city_id,
            language=payload.language,
            metadata=completion.metadata,
        )

    session = await service.start_stream(messages)

    async def event_generator() -> AsyncIterator[str]:
        completed = False
        try:
            async for event in session.events():
                if await request.is_disconnected():
                    break
                if event.type == "token":
                    yield _sse("token", {"delta": event.delta})
                elif event.type == "done":
                    completed = True
                    yield _sse("done", event.metadata)
                    break
            if not completed:
                yield _sse(
                    "done",
                    {"model": None, "finish_reason": "cancelled", "usage": None},
                )
        except asyncio.CancelledError:
            raise
        except AppError as exc:
            logger.warning("Chat stream error: %s", exc.code)
            yield _sse("error", {"code": exc.code, "message": exc.message})
        except Exception:
            logger.exception("Unexpected chat stream failure")
            yield _sse(
                "error",
                {
                    "code": "internal_error",
                    "message": "Something went wrong while generating the answer. Please retry.",
                },
            )
        finally:
            await session.close()

    headers = {
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no",
    }
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers=headers,
    )
