import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { characterManifest } from "@/data/characters";
import {
  firstExperienceCity,
  getExperienceAsset,
  hasExperience,
  resolveExperienceAsset,
} from "@/data/experiences";
import type { CityEntry } from "@/types";

describe("experience manifest", () => {
  it("uses committed 360 images from public/360", () => {
    for (const cityId of [
      "rabat",
      "marrakech",
      "casablanca",
      "tanger",
      "fes",
      "tetouan",
      "agadir",
      "meknes",
    ]) {
      const asset = getExperienceAsset(cityId);

      expect(asset).not.toBeNull();
      expect(asset?.cityId).toBe(cityId);
      expect(asset?.demo).toBe(true);
      expect(asset?.panorama).toMatch(/^\/360\/.+\.(jpg|jpeg|png|webp)$/);
      expect(asset?.credits.panorama.license).toBe("Project demo asset");
      expect(
        existsSync(path.join(process.cwd(), "public", decodeURIComponent(asset!.panorama))),
      ).toBe(true);
    }
  });

  it("returns null for cities without a 360 image", () => {
    expect(getExperienceAsset("chefchaouen")).toBeNull();
    expect(getExperienceAsset(null)).toBeNull();
    expect(getExperienceAsset(undefined)).toBeNull();
    expect(hasExperience("marrakech")).toBe(true);
    expect(hasExperience("chefchaouen")).toBe(false);
  });

  it("picks the first city that has an immersive scene", () => {
    const cities = [{ id: "chefchaouen" }, { id: "rabat" }, { id: "tanger" }] as CityEntry[];

    expect(firstExperienceCity(cities)?.id).toBe("rabat");
    expect(firstExperienceCity([{ id: "chefchaouen" }] as CityEntry[])).toBeNull();
    expect(firstExperienceCity([])).toBeNull();
  });

  it("resolves a scene with a committed panorama for all 25 cities", () => {
    const cityIds = Object.keys(characterManifest);

    expect(cityIds).toHaveLength(25);
    for (const cityId of cityIds) {
      const asset = resolveExperienceAsset(cityId);
      expect(asset?.cityId).toBe(cityId);
      const discovered = getExperienceAsset(cityId);
      if (discovered) {
        expect(asset?.panorama).toBe(discovered.panorama);
      } else {
        expect(asset?.panorama).toMatch(/^\/panoramas\/cities\/[a-z-]+\.jpg$/);
      }
      expect(
        existsSync(path.join(process.cwd(), "public", decodeURIComponent(asset!.panorama))),
      ).toBe(true);
    }
    expect(resolveExperienceAsset("unknown-city")).toBeNull();
  });

  it("uses Wikimedia Commons credits for mapped cities without a 360 image", () => {
    const ouarzazate = resolveExperienceAsset("ouarzazate");
    expect(ouarzazate?.demo).toBe(false);
    expect(ouarzazate?.credits.panorama.license).toBe("CC BY-SA 4.0");

    const merzouga = resolveExperienceAsset("merzouga");
    expect(merzouga?.credits.panorama.license).toBe("CC BY-SA 2.5");

    const oujda = resolveExperienceAsset("oujda");
    expect(oujda?.credits.panorama.license).toBe("CC0");
  });
});
