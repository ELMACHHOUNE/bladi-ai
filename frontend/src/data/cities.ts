import type { CityEntry, CityPresentation, MapPoint } from "@/types";

export const MAP_VIEWBOX = 600;

/**
 * Provisional linear fit against the supplied 600x600 vector map.
 * The dev calibration mode is the authority; production data is never written
 * from the browser. Coordinates are percentages of the rendered map box.
 */
export const MAP_PROJECTION = {
  xOffset: 627.31,
  xScale: 36.19,
  yOffset: 1345.3,
  yScale: -36.75,
} as const;

export const PORTRAIT_VISUAL_FEET: Record<string, MapPoint> = {
  marrakech: { x: 51.5, y: 30.48 },
  fes: { x: 77.6, y: 30.0 },
  rabat: { x: 64.2, y: 30.0 },
  tanger: { x: 58.0, y: 17.0 },
  tetouan: { x: 86.5, y: 16.2 },
};

export const PORTRAIT_MOBILE_FEET: Record<string, MapPoint> = {
  marrakech: { x: 42.0, y: 34.0 },
  fes: { x: 84.0, y: 34.0 },
  rabat: { x: 67.0, y: 34.0 },
  tanger: { x: 58.0, y: 15.0 },
  tetouan: { x: 88.0, y: 16.2 },
};

export const FEATURED_ORDER = ["marrakech", "fes", "rabat", "tanger", "tetouan"];

export function projectLatLng(lat: number, lng: number): MapPoint {
  const x = MAP_PROJECTION.xOffset + MAP_PROJECTION.xScale * lng;
  const y = MAP_PROJECTION.yOffset + MAP_PROJECTION.yScale * lat;
  return {
    x: Number((x / 6).toFixed(2)),
    y: Number((y / 6).toFixed(2)),
  };
}

export function buildCityPresentation(city: CityEntry): CityPresentation {
  const anchor = projectLatLng(city.lat, city.lng);
  return {
    id: city.id,
    mapX: anchor.x,
    mapY: anchor.y,
    visual: city.portrait ? PORTRAIT_VISUAL_FEET[city.id] : undefined,
  };
}

export function buildCityPresentations(cities: CityEntry[]) {
  return Object.fromEntries(cities.map((city) => [city.id, buildCityPresentation(city)]));
}

export function visualPoint(presentation: CityPresentation | undefined): MapPoint | null {
  if (!presentation) return null;
  return presentation.visual ?? { x: presentation.mapX, y: presentation.mapY };
}
