"""Loads and validates the canonical city catalog once per process."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from app.schemas.catalog import CatalogFile, CityEntry, ContextEntry

DATA_PATH = Path(__file__).resolve().parents[1] / "data" / "cities.json"

MOROCCO_CONTEXT_ID = "morocco"
EXPECTED_CITY_COUNT = 25
EXPECTED_PORTRAIT_IDS = {"marrakech", "fes", "rabat", "tanger", "tetouan"}


@lru_cache(maxsize=1)
def get_catalog() -> CatalogFile:
    raw = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    catalog = CatalogFile.model_validate(raw)
    _validate_catalog(catalog)
    return catalog


def _validate_catalog(catalog: CatalogFile) -> None:
    ids = [city.id for city in catalog.cities]
    if len(ids) != len(set(ids)):
        raise RuntimeError("Duplicate city IDs in cities.json")
    if len(catalog.cities) != EXPECTED_CITY_COUNT:
        raise RuntimeError(
            f"Expected {EXPECTED_CITY_COUNT} cities in cities.json, found {len(catalog.cities)}"
        )
    portraits = {city.id for city in catalog.cities if city.portrait}
    if portraits != EXPECTED_PORTRAIT_IDS:
        raise RuntimeError(
            "Portrait cities must match the supplied artwork: "
            f"{sorted(EXPECTED_PORTRAIT_IDS)}; found {sorted(portraits)}"
        )
    if MOROCCO_CONTEXT_ID not in catalog.contexts:
        raise RuntimeError("Missing the 'morocco' context in cities.json")
    if catalog.contexts[MOROCCO_CONTEXT_ID].kind != "context":
        raise RuntimeError("The 'morocco' entry must be a context, not a city")


def get_entry(context_id: str) -> CityEntry | ContextEntry | None:
    catalog = get_catalog()
    for city in catalog.cities:
        if city.id == context_id:
            return city
    return catalog.contexts.get(context_id)


def require_entry(context_id: str) -> CityEntry | ContextEntry:
    from app.core.errors import UnknownContextError

    entry = get_entry(context_id)
    if entry is None:
        raise UnknownContextError()
    return entry


def is_known_context(context_id: str) -> bool:
    return get_entry(context_id) is not None
