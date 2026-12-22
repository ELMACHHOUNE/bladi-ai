"""FastAPI dependencies."""

from __future__ import annotations

from fastapi import Request

from app.core.config import get_settings
from app.core.errors import MissingConfigurationError
from app.services.llm_types import LLMService
from app.services.mock_llm import MockLLMService
from app.services.openrouter import OpenRouterService


def get_llm_service(request: Request) -> LLMService:
    settings = get_settings()
    if settings.mock_llm:
        return MockLLMService(delay=0.012)
    if not settings.has_openrouter_credentials:
        raise MissingConfigurationError()
    service: OpenRouterService | None = getattr(request.app.state, "openrouter", None)
    if service is None:
        raise MissingConfigurationError()
    return service
