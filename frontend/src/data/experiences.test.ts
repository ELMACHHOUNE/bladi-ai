import { describe, expect, it } from "vitest";

import {
  experienceManifest,
  firstExperienceCity,
  getExperienceAsset,
  hasExperience,
} from "@/data/experiences";
import type { CityEntry } from "@/types";

describe("experience manifest", () => {
  it("publishes the Rabat demonstration scene with local assets", () => {
    const asset = getExperienceAsset("rabat");

    expect(asset).not.toBeNull();
    expect(asset?.cityId).toBe("rabat");
    expect(asset?.demo).toBe(true);
    expect(asset?.panorama).toMatch(/^\/panoramas\/.+\.jpg$/);
    expect(asset?.model).toMatch(/^\/models\/.+\.glb$/);
    expect(asset?.credits.panorama.license).toBe("CC0 1.0");
    expect(asset?.credits.model.license).toBe("CC0 1.0");
  });

  it("returns null for cities without a published scene", () => {
    expect(getExperienceAsset("fes")).toBeNull();
    expect(getExperienceAsset(null)).toBeNull();
    expect(getExperienceAsset(undefined)).toBeNull();
    expect(hasExperience("marrakech")).toBe(false);
    expect(hasExperience("rabat")).toBe(true);
  });

  it("only references assets that exist in the manifest", () => {
    for (const asset of Object.values(experienceManifest)) {
      expect(hasExperience(asset.cityId)).toBe(true);
      expect(asset.panorama.startsWith("/")).toBe(true);
      expect(asset.model.startsWith("/")).toBe(true);
    }
  });

  it("picks the first city that has an immersive scene", () => {
    const cities = [{ id: "fes" }, { id: "rabat" }, { id: "tanger" }] as CityEntry[];

    expect(firstExperienceCity(cities)?.id).toBe("rabat");
    expect(firstExperienceCity([{ id: "fes" }] as CityEntry[])).toBeNull();
    expect(firstExperienceCity([])).toBeNull();
  });
});
