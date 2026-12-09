import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { PORTRAIT_IDS } from "@/data/characters";
import {
  FEATURED_ORDER,
  MAP_PROJECTION,
  MAP_VIEWBOX,
  PORTRAIT_VISUAL_FEET,
  buildCityPresentation,
  projectLatLng,
  visualPoint,
} from "@/data/cities";
import type { CityEntry } from "@/types";

interface BackendCity {
  id: string;
  lat: number;
  lng: number;
  portrait: boolean;
  featured: boolean;
}

const backend = JSON.parse(
  readFileSync(path.resolve(process.cwd(), "../backend/app/data/cities.json"), "utf8"),
) as { cities: BackendCity[] };

function backendCity(id: string): BackendCity {
  const city = backend.cities.find((item) => item.id === id);
  if (!city) throw new Error(`Missing backend city ${id}`);
  return city;
}

function asCityEntry(city: BackendCity): CityEntry {
  return {
    id: city.id,
    kind: "city",
    names: { en: city.id, fr: city.id, ar: city.id, darija: city.id },
    tagline: { en: "", fr: "", ar: "", darija: "" },
    persona: {
      name: { en: "", fr: "", ar: "", darija: "" },
      bio: "",
      style: "",
    },
    greetings: { en: "", fr: "", ar: "", darija: "" },
    suggestions: { en: [], fr: [], ar: [], darija: [] },
    facts: {
      summary: "",
      history: [],
      landmarks: [],
      food: [],
      crafts: [],
      festivals: [],
      tips: [],
    },
    sources: [],
    knowledge_status: "unverified",
    region: "",
    lat: city.lat,
    lng: city.lng,
    accent: "#000000",
    featured: city.featured,
    portrait: city.portrait,
  };
}

describe("catalog and map calibration", () => {
  it("keeps all 25 backend destinations and unique ids", () => {
    expect(backend.cities).toHaveLength(25);
    expect(new Set(backend.cities.map((city) => city.id)).size).toBe(25);
  });

  it("keeps portrait ids in sync with the backend", () => {
    const backendPortraits = backend.cities
      .filter((city) => city.portrait)
      .map((city) => city.id)
      .sort();
    expect([...PORTRAIT_IDS].sort()).toEqual(backendPortraits);
  });

  it("keeps the featured order valid", () => {
    expect(FEATURED_ORDER).toHaveLength(5);
    for (const id of FEATURED_ORDER) {
      const city = backendCity(id);
      expect(city.portrait).toBe(true);
      expect(city.featured).toBe(true);
    }
  });

  it("projects known coordinates onto the supplied 600x600 map", () => {
    expect(MAP_VIEWBOX).toBe(600);
    expect(projectLatLng(backendCity("marrakech").lat, backendCity("marrakech").lng)).toEqual({
      x: 56.3,
      y: 30.48,
    });
    expect(projectLatLng(backendCity("fes").lat, backendCity("fes").lng)).toEqual({
      x: 74.39,
      y: 15.78,
    });
    expect(MAP_PROJECTION.xOffset + MAP_PROJECTION.xScale * -5).toBeCloseTo(446.36, 2);
  });

  it("keeps every projected anchor inside the map", () => {
    for (const city of backend.cities) {
      const point = projectLatLng(city.lat, city.lng);
      expect(point.x).toBeGreaterThan(0);
      expect(point.x).toBeLessThan(100);
      expect(point.y).toBeGreaterThan(0);
      expect(point.y).toBeLessThan(100);
    }
  });

  it("uses the calibrated portrait feet only for illustrated guides", () => {
    const marrakech = buildCityPresentation(asCityEntry(backendCity("marrakech")));
    expect(marrakech.visual).toEqual(PORTRAIT_VISUAL_FEET.marrakech);
    expect(visualPoint(marrakech)).toEqual({ x: 51.5, y: 30.48 });

    const casablanca = buildCityPresentation(asCityEntry(backendCity("casablanca")));
    expect(casablanca.visual).toBeUndefined();
    expect(visualPoint(casablanca)).toEqual({
      x: casablanca.mapX,
      y: casablanca.mapY,
    });
  });
});
