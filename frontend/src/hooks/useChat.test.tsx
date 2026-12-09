import { renderHook, act, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { fesFixture } from "@/test/fixtures";

const { streamChatMock } = vi.hoisted(() => ({
  streamChatMock: vi.fn(),
}));

vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();
  return { ...actual, streamChat: streamChatMock };
});

import { ApiError } from "@/lib/api";
import { loadHistory } from "@/lib/storage";
import { useChat } from "@/hooks/useChat";

describe("useChat", () => {
  beforeEach(() => {
    window.localStorage.clear();
    streamChatMock.mockReset();
  });

  it("streams a message into a completed turn and persists it", async () => {
    streamChatMock.mockImplementation(
      async ({ onEvent }: { onEvent: (event: unknown) => void }) => {
        onEvent({ type: "token", delta: "Start at " });
        onEvent({ type: "token", delta: "Bab Boujloud." });
        onEvent({ type: "done", finish_reason: "stop" });
      },
    );

    const { result } = renderHook(() =>
      useChat({ contextId: "fes", entry: fesFixture, language: "en" }),
    );

    act(() => {
      result.current.send("  Where should I begin?  ");
    });

    await waitFor(() => expect(result.current.status).toBe("idle"));

    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[0]).toMatchObject({
      role: "user",
      content: "Where should I begin?",
      status: "complete",
    });
    expect(result.current.messages[1]).toMatchObject({
      role: "assistant",
      content: "Start at Bab Boujloud.",
      status: "complete",
    });
    expect(loadHistory("fes")).toHaveLength(2);

    const call = streamChatMock.mock.calls[0]?.[0];
    expect(call).toMatchObject({
      cityId: "fes",
      language: "en",
      message: "Where should I begin?",
      history: [],
    });
  });

  it("interrupts a stream without losing partial text", async () => {
    streamChatMock.mockImplementation(
      ({
        onEvent,
        signal,
      }: {
        onEvent: (event: unknown) => void;
        signal?: AbortSignal;
      }) =>
        new Promise((_resolve, reject) => {
          onEvent({ type: "token", delta: "Partial answer" });
          signal?.addEventListener(
            "abort",
            () => reject(new DOMException("Aborted", "AbortError")),
            { once: true },
          );
        }),
    );

    const { result } = renderHook(() =>
      useChat({ contextId: "fes", entry: fesFixture, language: "en" }),
    );

    act(() => {
      result.current.send("Tell me about the medina");
    });

    await waitFor(() =>
      expect(result.current.messages.at(-1)?.content).toBe("Partial answer"),
    );

    act(() => {
      result.current.stop();
    });

    await waitFor(() => expect(result.current.status).toBe("interrupted"));
    expect(result.current.messages.at(-1)).toMatchObject({
      role: "assistant",
      content: "Partial answer",
      status: "interrupted",
    });
    expect(result.current.streaming).toBe(false);
  });

  it("retries the last user turn after an interruption", async () => {
    streamChatMock.mockImplementationOnce(
      ({ onEvent, signal }: { onEvent: (event: unknown) => void; signal?: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          onEvent({ type: "token", delta: "Half" });
          signal?.addEventListener(
            "abort",
            () => reject(new DOMException("Aborted", "AbortError")),
            { once: true },
          );
        }),
    );
    streamChatMock.mockImplementationOnce(
      async ({ onEvent }: { onEvent: (event: unknown) => void }) => {
        onEvent({ type: "token", delta: "Complete answer" });
        onEvent({ type: "done", finish_reason: "stop" });
      },
    );

    const { result } = renderHook(() =>
      useChat({ contextId: "fes", entry: fesFixture, language: "fr" }),
    );

    act(() => {
      result.current.send("Une question");
    });
    await waitFor(() => expect(result.current.messages.at(-1)?.content).toBe("Half"));
    act(() => result.current.stop());
    await waitFor(() => expect(result.current.status).toBe("interrupted"));

    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe("idle"));

    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[0]?.content).toBe("Une question");
    expect(result.current.messages[1]).toMatchObject({
      role: "assistant",
      content: "Complete answer",
      status: "complete",
    });
    expect(streamChatMock.mock.calls[1]?.[0].history).toEqual([]);
  });

  it("surfaces a transport error and keeps the user message", async () => {
    streamChatMock.mockRejectedValueOnce(new ApiError("network", "Offline", 0, true));

    const { result } = renderHook(() =>
      useChat({ contextId: "fes", entry: fesFixture, language: "en" }),
    );

    act(() => {
      result.current.send("Are you there?");
    });

    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.error).toMatchObject({ code: "network" });
    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[0]?.content).toBe("Are you there?");
    expect(result.current.messages[1]).toMatchObject({
      role: "assistant",
      content: "",
      status: "error",
    });
  });

  it("reset clears only the active city history", async () => {
    window.localStorage.setItem(
      "halqa.history.v1.rabat",
      JSON.stringify({ version: 1, contextId: "rabat", updatedAt: 1, messages: [] }),
    );

    const { result } = renderHook(() =>
      useChat({ contextId: "fes", entry: fesFixture, language: "en" }),
    );

    act(() => result.current.reset());

    expect(loadHistory("fes")).toEqual([]);
    expect(loadHistory("rabat")).toEqual([]);
  });
});
