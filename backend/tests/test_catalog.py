from __future__ import annotations

from app.services.catalog import get_catalog


def test_catalog_has_25_cities_and_morocco_context() -> None:
    catalog = get_catalog()
    assert len(catalog.cities) == 25
    assert "morocco" in catalog.contexts
    assert catalog.contexts["morocco"].kind == "context"


def test_every_city_has_required_persona_data() -> None:
    for city in get_catalog().cities:
        assert city.persona.name.en
        assert city.persona.bio
        assert city.greetings.en
        assert len(city.suggestions.en) >= 3
        assert city.facts.summary
        assert city.accent.startswith("#")
        assert -90 <= city.lat <= 90
        assert -180 <= city.lng <= 180


def test_five_supplied_portraits_match_artwork() -> None:
    catalog = get_catalog()
    portraits = {city.id for city in catalog.cities if city.portrait}
    assert portraits == {"marrakech", "fes", "rabat", "tanger", "tetouan"}


def test_featured_cities_have_verified_official_sources() -> None:
    catalog = get_catalog()
    by_id = {city.id: city for city in catalog.cities}
    for city_id in ("marrakech", "fes", "rabat", "tetouan"):
        city = by_id[city_id]
        assert city.knowledge_status == "curated_verified"
        assert city.sources
        assert "visitmorocco.com" in str(city.sources[0].url)


def test_cities_endpoint(client) -> None:
    response = client.get("/api/cities")
    assert response.status_code == 200
    body = response.json()
    assert len(body["cities"]) == 25
    assert body["contexts"]["morocco"]["kind"] == "context"
    ids = {city["id"] for city in body["cities"]}
    assert {"marrakech", "merzouga", "dakhla", "tanger"} <= ids
