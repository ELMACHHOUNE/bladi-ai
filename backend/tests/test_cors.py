from __future__ import annotations

from collections.abc import Callable, Iterator

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings, get_settings
from app.main import create_app

VERCEL_ORIGIN = "https://bladi-ai.vercel.app"


@pytest.fixture()
def cors_client(monkeypatch: pytest.MonkeyPatch) -> Iterator[Callable[..., TestClient]]:
    def build(origins: str, regex: str = "") -> TestClient:
        monkeypatch.setenv("ALLOWED_ORIGINS", origins)
        monkeypatch.setenv("ALLOWED_ORIGIN_REGEX", regex)
        get_settings.cache_clear()
        return TestClient(create_app())

    yield build
    get_settings.cache_clear()


@pytest.mark.parametrize("origin", ["https://iabladi.ma", "https://www.iabladi.ma", VERCEL_ORIGIN])
def test_default_frontend_origins(cors_client: Callable[..., TestClient], origin: str) -> None:
    with cors_client(Settings.model_fields["allowed_origins"].default) as client:
        response = client.options(
            "/api/chat", headers={"Origin": origin, "Access-Control-Request-Method": "POST"}
        )
    assert response.headers["access-control-allow-origin"] == origin


def test_settings_normalize_origins_and_app_url() -> None:
    settings = Settings(
        allowed_origins=f" {VERCEL_ORIGIN}/ , http://localhost:5173 , {VERCEL_ORIGIN} ",
        allowed_origin_regex="   ",
        app_url=f"{VERCEL_ORIGIN}/",
    )

    assert settings.allowed_origins_list == [VERCEL_ORIGIN, "http://localhost:5173"]
    assert settings.allowed_origin_regex_value is None
    assert settings.app_url == VERCEL_ORIGIN


def test_cors_preflight_allows_configured_origin_with_trailing_slash(
    cors_client: Callable[..., TestClient],
) -> None:
    with cors_client(f"{VERCEL_ORIGIN}/") as client:
        response = client.options(
            "/api/chat",
            headers={
                "Origin": VERCEL_ORIGIN,
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == VERCEL_ORIGIN
    assert "POST" in response.headers["access-control-allow-methods"]


def test_cors_simple_request_returns_allow_origin(cors_client: Callable[..., TestClient]) -> None:
    with cors_client(VERCEL_ORIGIN) as client:
        response = client.get("/api/health", headers={"Origin": VERCEL_ORIGIN})

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == VERCEL_ORIGIN


def test_cors_rejects_unlisted_origin(cors_client: Callable[..., TestClient]) -> None:
    with cors_client(VERCEL_ORIGIN) as client:
        response = client.options(
            "/api/chat",
            headers={
                "Origin": "https://evil.example.com",
                "Access-Control-Request-Method": "POST",
            },
        )

    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers


def test_cors_origin_regex_matches_vercel_preview_domains(
    cors_client: Callable[..., TestClient],
) -> None:
    preview_origin = "https://bladi-ai-git-feature-team.vercel.app"
    with cors_client("", r"https://bladi-ai-[a-z0-9-]+\.vercel\.app") as client:
        allowed = client.options(
            "/api/chat",
            headers={
                "Origin": preview_origin,
                "Access-Control-Request-Method": "POST",
            },
        )
        rejected = client.options(
            "/api/chat",
            headers={
                "Origin": "https://bladi-ai-git-feature-team.vercel.app.evil.com",
                "Access-Control-Request-Method": "POST",
            },
        )

    assert allowed.status_code == 200
    assert allowed.headers["access-control-allow-origin"] == preview_origin
    assert rejected.status_code == 400
