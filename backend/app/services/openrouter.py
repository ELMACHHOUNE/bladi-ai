"""Async OpenRouter client with incremental SSE parsing and sanitized errors."""

from __future__ import annotations

import json
import logging
import time
from collections.abc import AsyncIterator
from typing import Any

import httpx

from app.core.config import Settings
from app.core.errors import UpstreamError, upstream_error_from_status
from app.services.llm_types import LLMService, StreamEvent

logger = logging.getLogger(__name__)


def _usage(value: object) -> dict[str, int | float] | None:
    """Keep the public metadata flat even when providers add nested details."""
    if not isinstance(value, dict):
        return None
    return {key: n for key, n in value.items() if type(n) in (int, float)}


def _coerce_content(value: Any) -> str:
    if isinstance(value, str):
        return value
    if isinstance(value, list):
        parts = []
        for item in value:
            if isinstance(item, str):
                parts.append(item)
            elif isinstance(item, dict) and isinstance(item.get("text"), str):
                parts.append(item["text"])
        return "".join(parts)
    return ""


class OpenRouterStream:
    def __init__(self, response: httpx.Response, started_at: float) -> None:
        self._response = response
        self._started_at = started_at
        self._closed = False
        self._model: str | None = None
        self._finish_reason: str | None = None
        self._usage: dict[str, int | float] | None = None

    async def events(self) -> AsyncIterator[StreamEvent]:
        try:
            async for line in self._response.aiter_lines():
                if self._closed:
                    break
                if not line or line.startswith(":"):
                    continue
                if not line.startswith("data:"):
                    continue
                raw = line[5:].strip()
                if not raw:
                    continue
                if raw == "[DONE]":
                    break
                try:
                    payload = json.loads(raw)
                except json.JSONDecodeError:
                    logger.debug("Ignoring malformed OpenRouter SSE data")
                    continue

                if isinstance(payload, dict) and payload.get("error"):
                    error = payload["error"]
                    message = error.get("message") if isinstance(error, dict) else None
                    logger.warning("OpenRouter stream error: %s", message)
                    raise UpstreamError(
                        "upstream_stream_error",
                        "The AI provider stopped the response unexpectedly. Please retry.",
                    )

                if isinstance(payload, dict) and isinstance(payload.get("model"), str):
                    self._model = payload["model"]
                if isinstance(payload, dict) and isinstance(payload.get("usage"), dict):
                    self._usage = _usage(payload["usage"])

                choices = payload.get("choices") if isinstance(payload, dict) else None
                if not choices:
                    continue
                choice = choices[0] if isinstance(choices, list) else None
                if not isinstance(choice, dict):
                    continue
                delta = choice.get("delta") or choice.get("message") or {}
                content = _coerce_content(delta.get("content") if isinstance(delta, dict) else "")
                if content:
                    yield StreamEvent(type="token", delta=content)
                finish_reason = choice.get("finish_reason")
                if isinstance(finish_reason, str) and finish_reason:
                    self._finish_reason = finish_reason
        finally:
            await self.close()

        yield StreamEvent(
            type="done",
            metadata=self._metadata(),
        )

    def _metadata(self) -> dict[str, object]:
        return {
            "model": self._model,
            "finish_reason": self._finish_reason,
            "usage": self._usage,
            "elapsed_ms": int((time.perf_counter() - self._started_at) * 1000),
        }

    async def close(self) -> None:
        if self._closed:
            return
        self._closed = True
        await self._response.aclose()


class OpenRouterService(LLMService):
    def __init__(self, client: httpx.AsyncClient, settings: Settings) -> None:
        self._client = client
        self._settings = settings

    def _headers(self) -> dict[str, str]:
        headers = {
            "Authorization": f"Bearer {self._settings.openrouter_api_key}",
            "Content-Type": "application/json",
            "Accept": "text/event-stream",
            "X-Title": self._settings.app_name,
        }
        if self._settings.app_url:
            headers["HTTP-Referer"] = self._settings.app_url
        return headers

    def _payload(self, messages: list[dict[str, str]], *, stream: bool) -> dict[str, object]:
        payload: dict[str, object] = {
            "model": self._settings.openrouter_model,
            "messages": messages,
            "stream": stream,
            "max_tokens": self._settings.max_output_tokens,
            "temperature": 0.3,
            "top_p": 0.95,
            "reasoning": {"enabled": False},
        }
        if self._settings.web_search_enabled:
            payload["tools"] = [
                {
                    "type": "openrouter:web_search",
                    "parameters": {"engine": "exa", "max_results": 3, "max_total_results": 3},
                }
            ]
        return payload

    async def start_stream(self, messages: list[dict[str, str]]) -> OpenRouterStream:
        started_at = time.perf_counter()
        request = self._client.build_request(
            "POST",
            f"{self._settings.openrouter_base_url}/chat/completions",
            headers=self._headers(),
            json=self._payload(messages, stream=True),
            timeout=httpx.Timeout(
                self._settings.request_timeout_seconds,
                connect=10.0,
                read=self._settings.request_timeout_seconds,
            ),
        )
        try:
            response = await self._client.send(request, stream=True)
        except httpx.ConnectTimeout as exc:
            raise UpstreamError(
                "upstream_timeout", "Could not reach the AI provider. Please retry."
            ) from exc
        except httpx.TimeoutException as exc:
            raise UpstreamError(
                "timeout", "The AI provider took too long to respond. Please retry."
            ) from exc
        except httpx.RequestError as exc:
            raise UpstreamError(
                "upstream_unavailable", "The AI provider is unreachable. Please retry."
            ) from exc

        if response.status_code >= 400:
            detail = (await response.aread()).decode("utf-8", "replace")
            await response.aclose()
            logger.warning("OpenRouter returned HTTP %s", response.status_code)
            raise upstream_error_from_status(response.status_code, detail)

        return OpenRouterStream(response, started_at)

    async def complete(self, messages: list[dict[str, str]]) -> Any:
        from app.services.llm_types import Completion

        started_at = time.perf_counter()
        try:
            response = await self._client.post(
                f"{self._settings.openrouter_base_url}/chat/completions",
                headers=self._headers(),
                json=self._payload(messages, stream=False),
                timeout=httpx.Timeout(
                    self._settings.request_timeout_seconds,
                    connect=10.0,
                    read=self._settings.request_timeout_seconds,
                ),
            )
        except httpx.ConnectTimeout as exc:
            raise UpstreamError(
                "upstream_timeout", "Could not reach the AI provider. Please retry."
            ) from exc
        except httpx.TimeoutException as exc:
            raise UpstreamError(
                "timeout", "The AI provider took too long to respond. Please retry."
            ) from exc
        except httpx.RequestError as exc:
            raise UpstreamError(
                "upstream_unavailable", "The AI provider is unreachable. Please retry."
            ) from exc

        if response.status_code >= 400:
            logger.warning("OpenRouter returned HTTP %s", response.status_code)
            raise upstream_error_from_status(response.status_code, response.text)

        try:
            data = response.json()
        except ValueError as exc:
            raise UpstreamError(
                "upstream_error", "The AI provider returned an unreadable response."
            ) from exc

        choices = data.get("choices") if isinstance(data, dict) else None
        choice = choices[0] if isinstance(choices, list) and choices else {}
        message = choice.get("message") if isinstance(choice, dict) else {}
        text = _coerce_content(message.get("content") if isinstance(message, dict) else "")
        if not text.strip():
            raise UpstreamError(
                "empty_response", "The AI provider returned an empty answer. Please retry."
            )

        return Completion(
            text=text.strip(),
            metadata={
                "model": data.get("model"),
                "finish_reason": choice.get("finish_reason") if isinstance(choice, dict) else None,
                "usage": _usage(data.get("usage")),
                "elapsed_ms": int((time.perf_counter() - started_at) * 1000),
            },
        )
