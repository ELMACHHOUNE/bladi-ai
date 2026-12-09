"""Shared LLM service interfaces."""

from __future__ import annotations

from collections.abc import AsyncIterator
from dataclasses import dataclass, field
from typing import Literal, Protocol


@dataclass(slots=True)
class StreamEvent:
    type: Literal["token", "done"]
    delta: str = ""
    metadata: dict[str, object] = field(default_factory=dict)


@dataclass(slots=True)
class Completion:
    text: str
    metadata: dict[str, object] = field(default_factory=dict)


class LLMStream(Protocol):
    def events(self) -> AsyncIterator[StreamEvent]:
        """Yield token events, then a single done event."""

    async def close(self) -> None:
        """Release the upstream connection. Safe to call more than once."""


class LLMService(Protocol):
    async def start_stream(self, messages: list[dict[str, str]]) -> LLMStream:
        """Open an upstream stream, raising AppError before any bytes are sent."""

    async def complete(self, messages: list[dict[str, str]]) -> Completion:
        """Return a complete answer (non-streaming fallback)."""
