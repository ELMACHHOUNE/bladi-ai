import pytest

from app.services.places import get_places


@pytest.mark.parametrize(
    ("query", "city", "category"),
    [
        ("beaches in El Jadida", "el_jadida", "beach"),
        ("Musées à Rabat", "rabat", "museum"),
        ("مطاعم مراكش", "marrakech", "restaurant"),
        ("9hwa Fes", "fes", "cafe"),
    ],
)
def test_country_guide_filters_by_city_and_topic(query, city, category):
    rows = get_places().search("morocco", query)
    assert 0 < len(rows) <= 6
    assert all(row["near"] == city and category in row["categories"] for row in rows)
    assert all(row["source"].startswith("https://www.openstreetmap.org/") for row in rows)


def test_named_place_and_city_scope():
    index = get_places()
    assert "Majorelle" in index.search("marrakech", "Jardin Majorelle")[0]["name"]
    assert index.search("rabat", "restaurants in Fes") == []
    assert index.search("morocco", "xyzzy123") == []
