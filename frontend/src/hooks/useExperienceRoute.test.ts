import { describe, expect, it } from "vitest";

import { parseExperiencePath } from "@/hooks/useExperienceRoute";

describe("parseExperiencePath", () => {
  it("reads the city id from the immersive route", () => {
    expect(parseExperiencePath("/experience/rabat")).toBe("rabat");
    expect(parseExperiencePath("/experience/rabat/")).toBe("rabat");
    expect(parseExperiencePath("/experience/RABAT")).toBe("rabat");
    expect(parseExperiencePath("/experience/tetouan")).toBe("tetouan");
  });

  it("ignores unrelated paths", () => {
    expect(parseExperiencePath("/")).toBeNull();
    expect(parseExperiencePath("/experience")).toBeNull();
    expect(parseExperiencePath("/experience/")).toBeNull();
    expect(parseExperiencePath("/experience/rabat/extra")).toBeNull();
    expect(parseExperiencePath("/city/rabat")).toBeNull();
    expect(parseExperiencePath("/experience/rabat/")).toBe("rabat");
  });

  it("accepts only URL-safe ids", () => {
    expect(parseExperiencePath("/experience/rabat-2")).toBe("rabat-2");
    expect(parseExperiencePath("/experience/rabat_2")).toBe("rabat_2");
    expect(parseExperiencePath("/experience/rabat%20")).toBeNull();
    expect(parseExperiencePath("/experience/rabat?lang=fr")).toBeNull();
  });
});
