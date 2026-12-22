from __future__ import annotations

import json

import httpx
import pytest

from app.core.config import Settings
from app.core.errors import UpstreamError
from app.services.openrouter import OpenRouterService


def _settings() -> Settings:
    return Settings(
        openrouter_api_key="test-key-not-real",
        openrouter_model="test/model",
        app_url="http://localhost:5173",
        app_name="Bladi Test",
    )


@pytest.mark.parametrize("enabled", [True, False])
async def test_search_switch_and_nested_usage(enabled: bool) -> None:
    settings = _settings()
    settings.web_search_enabled = enabled

    def handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content)
        assert ("tools" in body) == enabled
        if enabled:
            assert body["tools"][0]["type"] == "openrouter:web_search"
        return httpx.Response(200, json={
            "choices": [{"message": {"content": "Salam"}}],
            "usage": {"total_tokens": 12, "prompt_tokens_details": {"cached_tokens": 3}},
        })

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        reply = await OpenRouterService(client, settings).complete([])
    assert reply.metadata["usage"] == {"total_tokens": 12}


def _sse_body() -> bytes:
    chunks = [
        {"model": "test/model", "choices": [{"delta": {"content": "Salam "}}]},
        {"choices": [{"delta": {"content": "Marrakech."}}]},
        {
            "choices": [{"delta": {}, "finish_reason": "stop"}],
            "usage": {"prompt_tokens": 10, "completion_tokens": 4, "total_tokens": 14},
        },
    ]
    lines = [f"data: {json.dumps(chunk)}\n\n" for chunk in chunks]
    lines.append("data: [DONE]\n\n")
    return "".join(lines).encode()


@pytest.mark.asyncio
async def test_start_stream_parses_tokens_and_done() -> None:
    captured: dict[str, object] = {}

    def handler(request: httpx.Request) -> httpx.Response:
        captured["authorization"] = request.headers.get("authorization")
        captured["referer"] = request.headers.get("http-referer")
        captured["title"] = request.headers.get("x-title")
        captured["payload"] = json.loads(request.content)
        return httpx.Response(
            200,
            headers={"content-type": "text/event-stream"},
            content=_sse_body(),
        )

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    service = OpenRouterService(client, _settings())
    stream = await service.start_stream(
        [
            {"role": "system", "content": "sys"},
            {"role": "user", "content": "hi"},
        ]
    )
    events = [event async for event in stream.events()]
    await client.aclose()

    assert [event.type for event in events] == ["token", "token", "done"]
    assert "".join(event.delta for event in events if event.type == "token") == "Salam Marrakech."
    assert events[-1].metadata["finish_reason"] == "stop"
    assert events[-1].metadata["usage"]["total_tokens"] == 14
    assert captured["authorization"] == "Bearer test-key-not-real"
    assert captured["referer"] == "http://localhost:5173"
    assert captured["title"] == "Bladi Test"
    payload = captured["payload"]
    assert payload["stream"] is True
    assert payload["model"] == "test/model"


@pytest.mark.asyncio
async def test_daily_failover_shared_across_modes_and_resets(monkeypatch) -> None:
    settings = _settings()
    settings.openrouter_fallback_keys = "second, second, ,third,fourth"
    now = 86399
    monkeypatch.setattr("app.services.openrouter.time.time", lambda: now)
    attempts = []

    def handler(request: httpx.Request) -> httpx.Response:
        attempts.append(request.headers["authorization"])
        if now < 86400 and attempts[-1] != "Bearer fourth":
            return httpx.Response(429, text="free-models-per-day")
        if json.loads(request.content)["stream"]:
            return httpx.Response(200, content=_sse_body())
        return httpx.Response(200, json={"choices": [{"message": {"content": "OK"}}]})

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        service = OpenRouterService(client, settings)
        stream = await service.start_stream([])
        assert [event.type async for event in stream.events()][-1] == "done"
        assert (await service.complete([])).text == "OK"
        now = 86400
        await service.complete([])
    assert attempts == [
        "Bearer test-key-not-real", "Bearer second", "Bearer third", "Bearer fourth",
        "Bearer fourth", "Bearer test-key-not-real",
    ]


@pytest.mark.asyncio
async def test_upstream_429_is_sanitized() -> None:
    settings = _settings()
    settings.openrouter_fallback_keys = "backup"

    def handler(request: httpx.Request) -> httpx.Response:
        assert request.headers["authorization"] == "Bearer test-key-not-real"
        return httpx.Response(429, content=b'{"error":{"message":"secret upstream text"}}')

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    service = OpenRouterService(client, settings)
    with pytest.raises(UpstreamError) as exc_info:
        await service.start_stream([{"role": "user", "content": "hi"}])
    await client.aclose()
    assert exc_info.value.code == "rate_limited"
    assert "secret upstream text" not in exc_info.value.message


@pytest.mark.asyncio
async def test_upstream_429_free_daily_quota_is_sanitized() -> None:
    def handler(_: httpx.Request) -> httpx.Response:
        message = (
            "Rate limit exceeded: free-models-per-day. "
            "Add 10 credits to unlock 1000 free model requests per day."
        )
        return httpx.Response(
            429,
            content=json.dumps({"error": {"message": message, "code": 429}}).encode(),
        )

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    service = OpenRouterService(client, _settings())
    with pytest.raises(UpstreamError) as exc_info:
        await service.start_stream([{"role": "user", "content": "hi"}])
    await client.aclose()
    assert exc_info.value.code == "upstream_quota_exhausted"
    assert exc_info.value.status_code == 429
    assert exc_info.value.retryable is False
    assert "free-models-per-day" not in exc_info.value.message


@pytest.mark.asyncio
async def test_upstream_authentication_error() -> None:
    def handler(_: httpx.Request) -> httpx.Response:
        return httpx.Response(401, content=b"{}")

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    service = OpenRouterService(client, _settings())
    with pytest.raises(UpstreamError) as exc_info:
        await service.start_stream([{"role": "user", "content": "hi"}])
    await client.aclose()
    assert exc_info.value.code == "upstream_auth_failed"


@pytest.mark.asyncio
async def test_provider_error_event_raises() -> None:
    body = b'data: {"error":{"message":"provider exploded with key sk-secret"}}\n\n'

    def handler(_: httpx.Request) -> httpx.Response:
        return httpx.Response(200, headers={"content-type": "text/event-stream"}, content=body)

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    service = OpenRouterService(client, _settings())
    stream = await service.start_stream([{"role": "user", "content": "hi"}])
    with pytest.raises(UpstreamError) as exc_info:
        async for _ in stream.events():
            pass
    await client.aclose()
    assert "sk-secret" not in exc_info.value.message


@pytest.mark.asyncio
async def test_non_streaming_completion() -> None:
    def handler(_: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={
                "model": "test/model",
                "choices": [
                    {"message": {"content": "A complete answer."}, "finish_reason": "stop"}
                ],
                "usage": {"total_tokens": 12},
            },
        )

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    service = OpenRouterService(client, _settings())
    completion = await service.complete([{"role": "user", "content": "hi"}])
    await client.aclose()
    assert completion.text == "A complete answer."
    assert completion.metadata["finish_reason"] == "stop"


@pytest.mark.asyncio
async def test_closing_generator_closes_upstream_response() -> None:
    def handler(_: httpx.Request) -> httpx.Response:
        return httpx.Response(200, content=_sse_body())

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    service = OpenRouterService(client, _settings())
    stream = await service.start_stream([{"role": "user", "content": "hi"}])
    generator = stream.events()
    first = await anext(generator)
    assert first.type == "token"
    await generator.aclose()
    assert stream._response.is_closed
    await client.aclose()
