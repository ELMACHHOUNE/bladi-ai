from __future__ import annotations

import os
from collections.abc import AsyncIterator, Iterator

import pytest
from fastapi.testclient import TestClient

os.environ.setdefault("MOCK_LLM", "false")
os.environ.setdefault("OPENROUTER_API_KEY", "")
os.environ["OPENROUTER_FALLBACK_KEYS"] = ""
os.environ.setdefault("OPENROUTER_MODEL", "")

from app.core.config import get_settings
from app.core.ratelimit import limiter
from app.main import create_app
from app.services.llm_types import Completion, LLMService, LLMStream, StreamEvent


@pytest.fixture()
def app():
    get_settings.cache_clear()
    application = create_app()
    limiter.enabled = False
    yield application
    limiter.enabled = True
    application.dependency_overrides.clear()


@pytest.fixture()
def client(app) -> Iterator[TestClient]:
    with TestClient(app) as test_client:
        yield test_client


class FakeStream(LLMStream):
    def __init__(self, events: list[StreamEvent], fail_after: bool = False) -> None:
        self._events = events
        self._fail_after = fail_after
        self.closed = False

    async def events(self) -> AsyncIterator[StreamEvent]:
        for event in self._events:
            yield event
            if self._fail_after and event.type == "token":
                from app.core.errors import UpstreamError

                raise UpstreamError("upstream_stream_error", "Upstream stopped.")

    async def close(self) -> None:
        self.closed = True


class FakeService(LLMService):
    def __init__(self, reply: str = "Salam! Marrakech is wonderful.") -> None:
        self.reply = reply
        self.last_messages: list[dict[str, str]] = []

    async def start_stream(self, messages: list[dict[str, str]]) -> FakeStream:
        self.last_messages = messages
        words = self.reply.split(" ")
        events = [StreamEvent("token", delta=word + " ") for word in words]
        events.append(
            StreamEvent(
                "done",
                metadata={"model": "fake/model", "finish_reason": "stop", "usage": None},
            )
        )
        return FakeStream(events)

    async def complete(self, messages: list[dict[str, str]]) -> Completion:
        self.last_messages = messages
        return Completion(
            text=self.reply,
            metadata={"model": "fake/model", "finish_reason": "stop", "usage": None},
        )


@pytest.fixture()
def fake_service() -> FakeService:
    return FakeService()
