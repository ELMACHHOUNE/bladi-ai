import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { chunkSpeech, pickVoice, useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";

describe("guide narration", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("prefers a male enhanced voice for the guide's locale", () => {
    const voices = [
      { name: "Basic", lang: "ar-MA", localService: true },
      { name: "Mouna Natural", lang: "ar-MA", localService: false },
      { name: "Jamal Natural", lang: "ar-MA", localService: false },
    ] as SpeechSynthesisVoice[];
    expect(pickVoice(voices, "ar-MA")).toBe(voices[2]);
    expect(pickVoice(voices, "ar-MA", "female")).toBe(voices[1]);
    expect(chunkSpeech("Salam! Welcome to Rabat.")).toEqual(["Salam! Welcome to Rabat."]);
  });

  it("cancels pending audio when the visitor starts over", () => {
    const fetch = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", fetch);
    const { result } = renderHook(() => useSpeechSynthesis({ neural: true }));
    act(() => result.current.speak("Welcome to Rabat."));
    expect(result.current.speaking).toBe(true);
    act(() => result.current.cancel());
    expect(fetch).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({
      body: JSON.stringify({ text: "Welcome to Rabat.", lang: "en-US", voice: "male" }),
      signal: expect.objectContaining({ aborted: true }),
    }));
    expect(result.current.speaking).toBe(false);
  });
});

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
      "Rabat is the capital of Morocco. The medina is a historic urban ensemble. " +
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
