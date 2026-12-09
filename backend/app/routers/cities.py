from __future__ import annotations

from fastapi import APIRouter

from app.schemas.catalog import CityCatalogResponse
from app.services.catalog import get_catalog

router = APIRouter(tags=["cities"])


@router.get("/cities", response_model=CityCatalogResponse, summary="Canonical city catalog")
async def list_cities() -> CityCatalogResponse:
    catalog = get_catalog()
    return CityCatalogResponse(
        meta=catalog.meta,
        cities=catalog.cities,
        contexts=catalog.contexts,
    )
