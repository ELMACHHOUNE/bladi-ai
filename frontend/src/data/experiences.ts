import type { CityEntry } from "@/types";

export interface ExperienceCredit {
  label: string;
  url: string;
  license: string;
}

export interface ExperienceAsset {
  cityId: string;
  panorama: string;
  model: string;
  demo: boolean;
  credits: {
    panorama: ExperienceCredit;
    model: ExperienceCredit;
  };
}

/**
 * Cities that have a published 360° scene and a rigged guide model.
 *
 * The first published scene is an intentionally labelled demonstration
 * environment: it reuses a CC0 stone-alley panorama rather than pretending to
 * be a photograph of Rabat. Add a new entry here only when the panorama and
 * model are both licensed and committed under `public/`.
 */
export const experienceManifest: Record<string, ExperienceAsset> = {
  rabat: {
    cityId: "rabat",
    panorama: "/panoramas/rabat/stone_alley_demo.jpg",
    model: "/models/guides/animated_human.glb",
    demo: true,
    credits: {
      panorama: {
        label: "Stone Alley 02 — Poly Haven",
        url: "https://polyhaven.com/a/stone_alley_02",
        license: "CC0 1.0",
      },
      model: {
        label: "Animated Human — Quaternius",
        url: "https://quaternius.com/packs/animatedman.html",
        license: "CC0 1.0",
      },
    },
  },
};

export function getExperienceAsset(cityId: string | null | undefined): ExperienceAsset | null {
  if (!cityId) return null;
  return experienceManifest[cityId] ?? null;
}

export function hasExperience(cityId: string | null | undefined): boolean {
  return getExperienceAsset(cityId) !== null;
}

export function firstExperienceCity(cities: CityEntry[]): CityEntry | null {
  return cities.find((city) => hasExperience(city.id)) ?? null;
}
