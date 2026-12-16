"""Deterministic local LLM used for tests and offline UI previews.

Enabled only with MOCK_LLM=true. It never calls OpenRouter. The answer is clearly
labelled so nobody mistakes it for a live model response.
"""

from __future__ import annotations

import asyncio
import re
from collections.abc import AsyncIterator

from app.services.llm_types import Completion, LLMService, LLMStream, StreamEvent


def _extract_city(system_prompt: str) -> str:
    match = re.search(r"local guide for (.+?) in the (.+?) region", system_prompt)
    if match:
        return match.group(1).strip()
    match = re.search(r"guide for (.+?)\n", system_prompt)
    if match:
        return match.group(1).strip()
    return "Morocco"


def _build_answer(system_prompt: str, latest: str) -> str:
    city = _extract_city(system_prompt)
    topic = latest.rsplit("\nVisitor: ", 1)[-1].strip()[:140] or "your question"
    return (
        f"Salam! I'm your local guide for **{city}** — and this is a locally generated "
        f"preview answer for: *{topic}*\n\n"
        "Live OpenRouter responses are disabled in this environment, so this canned reply "
        "demonstrates the full streaming chat experience without spending API credits. "
        "In a configured deployment, the persona would answer from the curated city context.\n\n"
        "- The map, characters, language switching, history and stop/retry controls all work.\n"
        "- Set `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` in `backend/.env` for real answers.\n"
        "- Practical details such as prices and opening hours should always be verified locally."
    )


class MockLLMStream(LLMStream):
    def __init__(self, answer: str, delay: float) -> None:
        self._answer = answer
        self._delay = delay
        self._closed = False

    async def events(self) -> AsyncIterator[StreamEvent]:
        words = re.findall(r"\S+\s*", self._answer)
        for word in words:
            if self._closed:
                break
            if self._delay:
                await asyncio.sleep(self._delay)
            yield StreamEvent(type="token", delta=word)
        yield StreamEvent(
            type="done",
            metadata={
                "model": "halqa/local-mock",
                "finish_reason": "stop",
                "usage": {
                    "prompt_tokens": 0,
                    "completion_tokens": len(words),
                    "total_tokens": len(words),
                },
                "elapsed_ms": int(sum(1 for _ in words) * self._delay * 1000),
            },
        )

    async def close(self) -> None:
        self._closed = True


class MockLLMService(LLMService):
    def __init__(self, delay: float = 0.0) -> None:
        self._delay = delay

    @staticmethod
    def _latest(messages: list[dict[str, str]]) -> str:
        for message in reversed(messages):
            if message.get("role") == "user":
                return message.get("content", "")
        return ""

    @staticmethod
    def _system(messages: list[dict[str, str]]) -> str:
        for message in messages:
            if message.get("role") == "system":
                return message.get("content", "")
        return ""

    async def start_stream(self, messages: list[dict[str, str]]) -> MockLLMStream:
        answer = _build_answer(self._system(messages), self._latest(messages))
        return MockLLMStream(answer, self._delay)

    async def complete(self, messages: list[dict[str, str]]) -> Completion:
        answer = _build_answer(self._system(messages), self._latest(messages))
        return Completion(
            text=answer,
            metadata={
                "model": "halqa/local-mock",
                "finish_reason": "stop",
                "usage": None,
                "elapsed_ms": 0,
            },
        )
