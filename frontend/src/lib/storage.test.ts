import { beforeEach, describe, expect, it } from "vitest";

import {
  clearHistory,
  loadHistory,
  saveHistory,
  toApiHistory,
} from "@/lib/storage";
import type { ChatMessage } from "@/types";

let counter = 0;
function message(overrides: Partial<ChatMessage> = {}): ChatMessage {
  counter += 1;
  return {
    id: `message-${counter}`,
    role: "user",
    content: `message ${counter}`,
    status: "complete",
    createdAt: 1_700_000_000_000 + counter,
    ...overrides,
  };
}

describe("conversation storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("round-trips messages per city", () => {
    const fes = [message({ content: "Fes question" })];
    const rabat = [message({ role: "assistant", content: "Rabat answer" })];

    expect(saveHistory("fes", fes)).toBe(true);
    expect(saveHistory("rabat", rabat)).toBe(true);

    expect(loadHistory("fes")).toEqual(fes);
    expect(loadHistory("rabat")).toEqual(rabat);
    expect(loadHistory("tanger")).toEqual([]);
  });

  it("clears one city without touching another", () => {
    saveHistory("fes", [message()]);
    saveHistory("rabat", [message()]);

    clearHistory("fes");

    expect(loadHistory("fes")).toEqual([]);
    expect(loadHistory("rabat")).toHaveLength(1);
  });

  it("bounds stored history to the newest 40 messages", () => {
    const messages = Array.from({ length: 55 }, (_, index) =>
      message({ content: `turn ${index}` }),
    );

    saveHistory("fes", messages);
    const loaded = loadHistory("fes");

    expect(loaded).toHaveLength(40);
    expect(loaded[0]?.content).toBe("turn 15");
    expect(loaded.at(-1)?.content).toBe("turn 54");
  });

  it("truncates oversized content and marks abandoned streams interrupted", () => {
    saveHistory("fes", [
      message({
        role: "assistant",
        content: "x".repeat(20_000),
        status: "streaming",
      }),
    ]);

    const loaded = loadHistory("fes");
    expect(loaded).toHaveLength(1);
    expect(loaded[0]?.content).toHaveLength(12_000);
    expect(loaded[0]?.status).toBe("interrupted");
  });

  it("ignores corrupt or foreign payloads", () => {
    window.localStorage.setItem("bladi.history.v1.fes", "not-json");
    expect(loadHistory("fes")).toEqual([]);

    window.localStorage.setItem(
      "bladi.history.v1.fes",
      JSON.stringify({ version: 99, contextId: "fes", messages: [] }),
    );
    expect(loadHistory("fes")).toEqual([]);

    window.localStorage.setItem(
      "bladi.history.v1.fes",
      JSON.stringify({
        version: 1,
        contextId: "rabat",
        messages: [message()],
      }),
    );
    expect(loadHistory("fes")).toEqual([]);
  });

  it("drops empty messages instead of saving blank turns", () => {
    saveHistory("fes", [
      message({ role: "assistant", content: "   ", status: "interrupted" }),
    ]);
    expect(loadHistory("fes")).toEqual([]);
    expect(window.localStorage.getItem("bladi.history.v1.fes")).toBeNull();
  });

  it("keeps recent exchanges within the API character budget without deleting earlier answers", () => {
    const messages = [
      message({ role: "user", content: "Old question" }),
      message({ role: "assistant", content: "a".repeat(3000) }),
      message({ role: "user", content: "New question" }),
      message({ role: "assistant", content: "b".repeat(2988) }),
    ];
    expect(toApiHistory(messages).map((item) => item.content)).toEqual([
      "New question",
      "b".repeat(2988),
    ]);
    expect(messages).toHaveLength(4);
    expect(toApiHistory([...messages, message({ role: "assistant", content: "c".repeat(6001) })])).toEqual([]);
  });

  it("builds bounded API history without errors or blanks", () => {
    const messages = Array.from({ length: 14 }, (_, index) =>
      message({ content: `turn ${index}`, role: index % 2 === 0 ? "user" : "assistant" }),
    );
    messages.push(message({ content: "", status: "complete" }));
    messages.push(message({ content: "failed", status: "error" }));

    const history = toApiHistory(messages, 6);

    expect(history).toHaveLength(6);
    expect(history[0]?.content).toBe("turn 8");
    expect(history.at(-1)?.content).toBe("turn 13");
    expect(history.every((item) => item.content.trim().length > 0)).toBe(true);
  });
});
