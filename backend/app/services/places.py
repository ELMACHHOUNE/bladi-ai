"""Small, process-local search index over the Morocco OpenStreetMap export."""

import json
import re
import unicodedata
from collections import Counter, defaultdict
from functools import lru_cache
from heapq import nlargest

from app.services.catalog import DATA_PATH, MOROCCO_CONTEXT_ID, get_catalog

GROUPS = {
    "restaurant": "restaurants resto restos مطعم مطاعم",
    "cafe": "cafes coffee مقهى مقاهي قهوة qahwa 9hwa",
    "restaurant cafe fast_food bakery pastry": "food eat lunch dinner manger nakol makla اكل",
    "beach beach_resort": "beaches plage plages شاطئ شواطئ بحر b7r",
    "museum": "museums musee musees متحف متاحف",
    "hotel hostel guest_house riad": "hotels stay dormir logement فندق فنادق",
    "garden park": "parks gardens parc parcs jardin jardins حديقة حدائق",
    "marketplace": "markets market souk souks marche سوق اسواق",
    "place_of_worship": "mosque mosques mosquee مسجد مساجد",
    "attraction museum viewpoint castle monument city_gate garden archaeological_site": (
        "attractions sights landmarks visit visiter places voir معالم نزور نشوف nchouf"
    ),
}
DETAILS = ("cuisine", "addr:street", "addr:city", "opening_hours", "fee", "wheelchair", "access")
STOP = {
    "the",
    "and",
    "for",
    "are",
    "what",
    "special",
    "today",
    "please",
    "recommend",
    "good",
    "where",
    "best",
    "near",
    "about",
    "tell",
    "with",
    "des",
    "les",
    "une",
    "dans",
    "pour",
    "sur",
    "hello",
    "bonjour",
    "salam",
    "مرحبا",
}


def normalize(text: str) -> str:
    plain = unicodedata.normalize("NFKD", text.casefold())
    stripped = "".join(c for c in plain if not unicodedata.combining(c))
    return " ".join(re.findall(r"[^\W_]+", stripped))


def terms(text: str) -> set[str]:
    words = set(normalize(text).split()) - STOP
    return words | {word[2:] for word in words if word.startswith("ال")}


class PlaceIndex:
    def __init__(self) -> None:
        self.cities = {
            normalize(name): city.id
            for city in get_catalog().cities
            for name in [city.id, *city.names.model_dump().values()]
            if name
        }
        self.cities.update(tangier="tanger", fez="fes", marrakesh="marrakech")
        self.names: dict[str, list[int]] = defaultdict(list)
        self.types: dict[str, list[int]] = defaultdict(list)
        self.rows: list[dict] = []
        with DATA_PATH.with_name("places.json").open(encoding="utf8") as src:
            for row in json.load(src):
                if not row["name"] or row["tags"].get("access") in {"private", "no"}:
                    continue
                idx = len(self.rows)
                tags = row["tags"]
                aliases = " ".join(
                    v
                    for k, v in tags.items()
                    if k.startswith("name") or k in {"alt_name", "cuisine"}
                )
                for word in terms(aliases):
                    if len(word) >= 3:
                        self.names[word].append(idx)
                for category in row["categories"]:
                    self.types[category].append(idx)
                self.rows.append(
                    {
                        "name": row["name"][:120],
                        "categories": row["categories"],
                        "near": (row["nearby_city"] or "").replace("-", "_"),
                        "lat": row["lat"],
                        "lon": row["lon"],
                        "source": "https://www.openstreetmap.org/" + row["id"],
                        **{key: tags[key][:100] for key in DETAILS if tags.get(key)},
                    }
                )

    def search(self, context: str, query: str) -> list[dict]:
        text = f" {normalize(query)} "
        cities = set()
        for alias, city in self.cities.items():
            if f" {alias} " in text:
                cities.add(city)
                text = text.replace(f" {alias} ", " ")
        if context != MOROCCO_CONTEXT_ID:
            if cities and context not in cities:
                return []
            cities = {context}

        words = terms(text)
        categories = words.intersection(self.types)
        generic = set()
        for group, synonyms in GROUPS.items():
            if words.intersection(synonyms.split()):
                (generic if " " in group else categories).update(group.split())
        categories = categories or generic
        scores: Counter[int] = Counter()
        for word in words - categories:
            scores.update(self.names.get(word, ()))
        if categories:
            candidates = {i for cat in categories for i in self.types.get(cat, ())}
        else:
            candidates = set(scores)

        def rank(i: int) -> tuple[int, int, int]:
            return scores[i], len(self.rows[i]), -i

        matches = (i for i in candidates if not cities or self.rows[i]["near"] in cities)
        return [self.rows[i] for i in nlargest(6, matches, key=rank)]


@lru_cache(maxsize=1)
def get_places() -> PlaceIndex:
    return PlaceIndex()
