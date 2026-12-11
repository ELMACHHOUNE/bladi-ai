import { describe, expect, it } from "vitest";

import { chunkSpeech } from "@/hooks/useSpeechSynthesis";

describe("chunkSpeech", () => {
  it("returns no chunks for blank input", () => {
    expect(chunkSpeech("")).toEqual([]);
    expect(chunkSpeech("   \n  ")).toEqual([]);
  });

  it("keeps a short answer as one chunk", () => {
    expect(chunkSpeech("Salam, welcome to Rabat.")).toEqual(["Salam, welcome to Rabat."]);
  });

  it("splits long answers into sentence-sized chunks", () => {
    const text =
      "Rabat is the capital of Morocco. The medina is a UNESCO World Heritage site. " +
      "The Kasbah of the Udayas overlooks the Bou Regreg river.";

    const chunks = chunkSpeech(text, 60);

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.length <= 60)).toBe(true);
    expect(chunks.join(" ")).toContain("Kasbah");
  });

  it("breaks unpunctuated text without exceeding the limit", () => {
    const text = "a".repeat(500);
    const chunks = chunkSpeech(text, 100);

    expect(chunks.length).toBe(5);
    expect(chunks.every((chunk) => chunk.length <= 100)).toBe(true);
    expect(chunks.join("")).toBe(text);
  });

  it("normalizes whitespace", () => {
    expect(chunkSpeech("  Salam   \n  Rabat  ")).toEqual(["Salam Rabat"]);
  });
});
