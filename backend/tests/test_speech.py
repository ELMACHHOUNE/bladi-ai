from unittest.mock import AsyncMock

import httpx


def test_moroccan_speech_escapes_input_and_keeps_key_private(client, app, monkeypatch):
    settings = app.state.settings
    monkeypatch.setattr(settings, "mock_llm", False)
    monkeypatch.setattr(settings, "azure_speech_region", "westeurope")
    monkeypatch.setattr(settings, "azure_speech_key", "test-only-key")
    post = AsyncMock(return_value=httpx.Response(
        200, content=b"audio", request=httpx.Request("POST", "https://example.com")
    ))
    monkeypatch.setattr(app.state.http_client, "post", post)
    health = client.get("/api/health")
    assert health.json()["neural_speech"] is True
    assert "test-only-key" not in health.text
    response = client.post("/api/speech", json={"lang": "ar-MA", "text": "مرحبا <break/>"})
    assert response.content == b"audio"
    ssml = post.call_args.kwargs["content"].decode()
    assert "ar-MA-JamalNeural" in ssml
    assert "مرحبا &lt;break/&gt;" in ssml


def test_female_voice_can_be_selected(client, app, monkeypatch):
    settings = app.state.settings
    monkeypatch.setattr(settings, "mock_llm", False)
    monkeypatch.setattr(settings, "azure_speech_region", "westeurope")
    monkeypatch.setattr(settings, "azure_speech_key", "test-only-key")
    post = AsyncMock(return_value=httpx.Response(
        200, content=b"audio", request=httpx.Request("POST", "https://example.com")
    ))
    monkeypatch.setattr(app.state.http_client, "post", post)
    response = client.post(
        "/api/speech",
        json={"lang": "en-US", "text": "Hello Rabat", "voice": "female"},
    )
    assert response.content == b"audio"
    ssml = post.call_args.kwargs["content"].decode()
    assert "en-US-AmandaMultilingualNeural" in ssml
