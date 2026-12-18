import { describe, expect, it } from "vitest";

import { resolveApiBase } from "@/lib/api";

describe("resolveApiBase", () => {
  it("defaults to the same-origin /api prefix", () => {
    expect(resolveApiBase(undefined)).toBe("/api");
    expect(resolveApiBase("")).toBe("/api");
    expect(resolveApiBase("   ")).toBe("/api");
    expect(resolveApiBase("/api/")).toBe("/api");
  });

  it("appends /api to the backend URL from the environment", () => {
    expect(resolveApiBase("https://bladi-ai-backend.vercel.app")).toBe(
      "https://bladi-ai-backend.vercel.app/api",
    );
    expect(resolveApiBase("https://bladi-ai-backend.vercel.app/")).toBe(
      "https://bladi-ai-backend.vercel.app/api",
    );
  });

  it("does not duplicate /api when it is already present", () => {
    expect(resolveApiBase("https://bladi-ai-backend.vercel.app/api")).toBe(
      "https://bladi-ai-backend.vercel.app/api",
    );
    expect(resolveApiBase("https://bladi-ai-backend.vercel.app/api/")).toBe(
      "https://bladi-ai-backend.vercel.app/api",
    );
  });

  it("supports a relative or path-prefixed backend base", () => {
    expect(resolveApiBase("/backend")).toBe("/backend/api");
    expect(resolveApiBase("https://example.com/backend")).toBe("https://example.com/backend/api");
  });
});
