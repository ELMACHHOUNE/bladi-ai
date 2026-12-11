import { describe, expect, it } from "vitest";

import { strings } from "@/i18n/strings";
import type { Language } from "@/types";

const languages: Language[] = ["en", "fr", "ar", "darija"];

function flatten(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    flatten(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe("experience translations", () => {
  const enKeys = flatten(strings.en.experience).sort();

  it.each(languages)("keeps the same keys in %s", (language) => {
    expect(flatten(strings[language].experience).sort()).toEqual(enKeys);
  });

  it.each(languages)("has no blank experience strings in %s", (language) => {
    const blank = flatten(strings[language].experience).filter((path) => {
      const value = path
        .split(".")
        .reduce<unknown>(
          (current, key) => (current as Record<string, unknown> | undefined)?.[key],
          strings[language].experience,
        );
      return typeof value !== "string" || value.trim() === "";
    });

    expect(blank).toEqual([]);
  });

  it("covers every microphone error code", () => {
    const codes = [
      "permission",
      "no-speech",
      "audio-capture",
      "network",
      "unsupported",
      "start",
      "unknown",
    ];

    for (const language of languages) {
      expect(Object.keys(strings[language].experience.micErrors).sort()).toEqual([...codes].sort());
    }
  });
});
