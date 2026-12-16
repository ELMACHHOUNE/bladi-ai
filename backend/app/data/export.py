"""Run python export.py morocco.osm.pbf. Requires osmium 4.4 and shapely 2."""

import collections
import json
import math
import sys
from pathlib import Path

import osmium as osm
from shapely import from_wkb

root = Path(__file__).resolve().parent
centers = {
    city["id"].replace("_", "-"): (city["lat"], city["lng"])
    for city in json.loads((root / "cities.json").read_text(encoding="utf8"))["cities"]
}
categories = {
    "amenity": (
        "restaurant cafe fast_food ice_cream food_court marketplace arts_centre theatre "
        "cinema planetarium place_of_worship"
    ),
    "tourism": (
        "museum gallery attraction viewpoint zoo aquarium theme_park artwork hotel hostel "
        "guest_house motel camp_site chalet resort wilderness_hut alpine_hut"
    ),
    "natural": "beach peak cave_entrance spring hot_spring dune arch cape volcano",
    "leisure": "garden park nature_reserve water_park amusement_arcade beach_resort marina",
    "historic": (
        "monument memorial castle fort city_gate archaeological_site ruins citywalls "
        "tower palace tomb aqueduct monastery battlefield heritage building"
    ),
    "shop": "bakery craft gift mall pastry confectionery",
    "waterway": "waterfall",
    "man_made": "lighthouse",
    "boundary": "national_park",
    "building": "riad",
}
rules = [(k, v) for k, vs in categories.items() for v in vs.split()]
name_keys = ["name", "name:ar", "name:fr", "name:en", "name:tzm", "name:zgh", "alt_name"]
keys = [
    *name_keys,
    "cuisine",
    "addr:city",
    "addr:street",
    "addr:housenumber",
    "opening_hours",
    "website",
    "contact:website",
    "wikidata",
    "wikipedia",
    "wheelchair",
    "fee",
    "access",
    "religion",
    "denomination",
    "heritage",
    "operator",
    "brand",
    *categories,
]
fmt = osm.geom.WKBFactory()


def dumps(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def nearby(y, x):
    c = math.cos(math.radians(y))
    d, city = min((math.hypot((x - b) * c, y - a) * 111.195, k) for k, (a, b) in centers.items())
    return (city, round(d, 2)) if d <= 15 else (None, None)


def main(source):
    p = (
        osm.FileProcessor(str(source))
        .with_locations()
        .with_areas()
        .with_filter(osm.filter.TagFilter(*rules))
    )
    counts = collections.Counter()
    records = {}
    failures = 0
    stamp = p.header.get("osmosis_replication_timestamp")
    print(stamp, flush=True)
    for o in p:
        t = {k: o.tags[k] for k in keys if k in o.tags}
        match = [v for k, v in rules if t.get(k) == v]
        if not match:
            continue
        kind = o.type_str()
        try:
            if kind == "n":
                key = "node/" + str(o.id)
                x, y = o.location.lon, o.location.lat
            elif kind == "a":
                key = ("way/" if o.from_way() else "relation/") + str(o.orig_id())
                pt = from_wkb(fmt.create_multipolygon(o)).representative_point()
                x, y = pt.x, pt.y
            elif kind == "w":
                key = "way/" + str(o.id)
                pt = from_wkb(fmt.create_linestring(o)).interpolate(0.5, normalized=True)
                x, y = pt.x, pt.y
            else:
                continue
        except Exception:
            failures += 1
            continue
        records[key] = (round(x, 7), round(y, 7), match, t)
    stats = {
        "source": "https://download.geofabrik.de/africa/morocco/",
        "attribution": "© OpenStreetMap contributors",
        "license": "https://opendatacommons.org/licenses/odbl/1-0/",
        "snapshot": stamp,
        "total": len(records),
        "geometry_errors": failures,
    }
    indexes = {k: [] for k in centers}
    named = 0
    with (
        (root / "places.json").open("w", encoding="utf8") as js,
        (root / "places.geojson").open("w", encoding="utf8") as geo,
    ):
        js.write("[")
        geo.write(
            '{"type":"FeatureCollection","attribution":"© OpenStreetMap contributors, '
            'ODbL 1.0","features":['
        )
        for i, (key, (x, y, types, tags)) in enumerate(records.items()):
            city, distance = nearby(y, x)
            if city:
                indexes[city].append(key)
            name = next((tags[k] for k in name_keys if tags.get(k)), None)
            named += bool(name)
            counts.update(set(types))
            props = dict(
                id=key,
                name=name,
                categories=types,
                nearby_city=city,
                distance_km=distance,
                tags=tags,
            )
            prefix = ",\n" if i else ""
            js.write(prefix + dumps(dict(**props, lat=y, lon=x)))
            geo.write(
                prefix
                + dumps(
                    dict(
                        type="Feature",
                        id=key,
                        properties=props,
                        geometry=dict(type="Point", coordinates=[x, y]),
                    )
                )
            )
        js.write("]\n")
        geo.write("]}\n")
    stats.update(
        named=named,
        categories=dict(counts.most_common()),
        nearby_counts={k: len(v) for k, v in indexes.items()},
    )
    for name, obj in [("summary", stats), ("nearby_ids", indexes)]:
        (root / (name + ".json")).write_text(
            json.dumps(obj, indent=2, ensure_ascii=False), encoding="utf8"
        )
    print(stats)
    groups = {
        "food": "restaurant cafe fast_food ice_cream food_court bakery pastry confectionery",
        "beaches": "beach beach_resort",
        "attractions": (
            "attraction museum gallery viewpoint zoo aquarium theme_park castle fort "
            "monument city_gate archaeological_site ruins garden park nature_reserve national_park "
            "cave_entrance waterfall lighthouse marketplace"
        ),
    }
    for label, types in groups.items():
        wanted = set(types.split())
        with (
            (root / "places.json").open(encoding="utf8") as src,
            (root / (label + ".json")).open("w", encoding="utf8") as dest,
        ):
            dest.write("[")
            count = 0
            for line in src:
                row = line.strip().lstrip("[").rstrip(",]")
                if not row:
                    continue
                obj = json.loads(row)
                if obj["name"] and wanted.intersection(obj["categories"]):
                    dest.write((",\n" if count else "") + row)
                    count += 1
            dest.write("]\n")
        print(label, count)


if __name__ == "__main__":
    main(sys.argv[1])
