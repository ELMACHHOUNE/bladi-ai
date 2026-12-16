from __future__ import annotations

from fastapi import APIRouter

from app import __version__
from app.core.config import Settings, get_settings
from app.schemas.common import HealthResponse

router = APIRouter(tags=["system"])


def _health(settings: Settings) -> HealthResponse:
    return HealthResponse(
        status="ok",
        app=settings.app_name,
        version=__version__,
        mode=settings.runtime_mode,
        model_configured=settings.has_openrouter_credentials,
        neural_speech=settings.neural_speech,
    )


@router.get("/health", response_model=HealthResponse, summary="Service health")
async def health() -> HealthResponse:
    return _health(get_settings())
