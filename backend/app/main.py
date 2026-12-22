"""IA BLADI FastAPI application entry point."""

from __future__ import annotations

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from starlette.exceptions import HTTPException as StarletteHTTPException

from app import __version__
from app.core.config import get_settings
from app.core.errors import AppError
from app.core.ratelimit import limiter
from app.routers import chat, cities, health, speech
from app.services.openrouter import OpenRouterService
from app.services.places import get_places

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger("bladi")


def _error_response(status_code: int, code: str, message: str, **extra: object) -> JSONResponse:
    detail: dict[str, object] = {"code": code, "message": message, **extra}
    return JSONResponse(status_code=status_code, content={"error": detail})


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    get_places()
    limits = httpx.Limits(max_connections=40, max_keepalive_connections=15)
    timeout = httpx.Timeout(settings.request_timeout_seconds, connect=10.0)
    async with httpx.AsyncClient(limits=limits, timeout=timeout, follow_redirects=False) as client:
        app.state.http_client = client
        app.state.openrouter = OpenRouterService(client, settings)
        app.state.settings = settings
        logger.info(
            "IA BLADI %s started in %s mode (model configured: %s)",
            __version__,
            settings.runtime_mode,
            settings.has_openrouter_credentials,
        )
        yield
        app.state.http_client = None
        app.state.openrouter = None


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=f"{settings.app_name} API",
        version=__version__,
        description="Moroccan city AI guides with streamed OpenRouter answers.",
        lifespan=lifespan,
    )
    app.state.limiter = limiter

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins_list,
        allow_origin_regex=settings.allowed_origin_regex_value,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Accept", "Authorization"],
        expose_headers=["Retry-After", "X-RateLimit-Limit", "X-RateLimit-Remaining"],
        max_age=600,
    )

    @app.exception_handler(AppError)
    async def app_error_handler(_: Request, exc: AppError) -> JSONResponse:
        return _error_response(
            exc.status_code,
            exc.code,
            exc.message,
            retryable=exc.retryable,
        )

    @app.exception_handler(RateLimitExceeded)
    async def rate_limit_handler(_: Request, exc: RateLimitExceeded) -> JSONResponse:
        return _error_response(
            429,
            "client_rate_limited",
            "You are asking quite quickly. Please pause for a moment and retry.",
            retryable=True,
            retry_after="60",
        )

    @app.exception_handler(RequestValidationError)
    async def validation_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
        errors = exc.errors()
        if errors:
            first = errors[0]
            location = ".".join(
                str(part) for part in first.get("loc", ()) if part not in {"body", "query"}
            )
            message = str(first.get("msg", "Invalid request"))
            if location:
                message = f"{location}: {message}"
        else:
            message = "Invalid request"
        return _error_response(422, "validation_error", message)

    @app.exception_handler(StarletteHTTPException)
    async def http_error_handler(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        message = exc.detail if isinstance(exc.detail, str) else "Request failed"
        return _error_response(exc.status_code, "http_error", message)

    @app.exception_handler(Exception)
    async def unhandled_error_handler(_: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled server error", exc_info=exc)
        return _error_response(
            500,
            "internal_error",
            "Something went wrong on the server. Please retry shortly.",
        )

    app.include_router(health.router, prefix="/api")
    app.include_router(cities.router, prefix="/api")
    app.include_router(chat.router, prefix="/api")
    app.include_router(speech.router, prefix="/api")

    @app.get("/", include_in_schema=False)
    async def root() -> dict[str, str]:
        return {
            "app": settings.app_name,
            "version": __version__,
            "docs": "/docs",
            "health": "/api/health",
        }

    return app


app = create_app()
