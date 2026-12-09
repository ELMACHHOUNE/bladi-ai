import { describe, expect, it } from "vitest";

import { consumeSSE, SSEParser } from "@/lib/sse";
import type { StreamEvent } from "@/types";

function streamFrom(chunks: string[]) {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
}

async function collect(chunks: string[], signal?: AbortSignal) {
  const events: StreamEvent[] = [];
  const finished = await consumeSSE(
    streamFrom(chunks),
    (event) => events.push(event),
    signal,
  );
  return { events, finished };
}

describe("SSEParser", () => {
  it("reassembles events split across chunks", () => {
    const parser = new SSEParser();

    expect(parser.feed('event: token\ndata: {"delta":"Sa')).toEqual([]);
    const events = parser.feed('lam"}\n\n');

    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      event: "token",
      data: '{"delta":"Salam"}',
    });
  });

  it("supports CRLF boundaries and multi-line data", () => {
    const parser = new SSEParser();
    const events = parser.feed("event: note\r\ndata: one\r\ndata: two\r\n\r\n");
    expect(events).toEqual([{ event: "note", data: "one\ntwo" }]);
  });

  it("flushes a final event without a trailing blank line", () => {
    const parser = new SSEParser();
    parser.feed('event: token\ndata: {"delta":"fin"}');
    expect(parser.flush()).toEqual([
      { event: "token", data: '{"delta":"fin"}' },
    ]);
    expect(parser.flush()).toEqual([]);
  });
});

describe("consumeSSE", () => {
  it("maps token and done events", async () => {
    const { events, finished } = await collect([
      'event: token\ndata: {"delta":"Salam"}\n\n',
      'event: token\ndata: {"delta":"!"}\n\n',
      'event: done\ndata: {"model":"mock","finish_reason":"stop"}\n\n',
    ]);

    expect(finished).toBe(true);
    expect(events).toEqual([
      { type: "token", delta: "Salam" },
      { type: "token", delta: "!" },
      {
        type: "done",
        model: "mock",
        finish_reason: "stop",
        usage: null,
        elapsed_ms: null,
      },
    ]);
  });

  it("stops after [DONE]", async () => {
    const { events, finished } = await collect([
      'event: token\ndata: {"delta":"one"}\n\n',
      "event: done\ndata: [DONE]\n\n",
      'event: token\ndata: {"delta":"ignored"}\n\n',
    ]);

    expect(finished).toBe(true);
    expect(events).toHaveLength(2);
    expect(events[1]).toMatchObject({ type: "done", finish_reason: "stop" });
    expect(events.some((event) => event.type === "token" && event.delta === "ignored")).toBe(
      false,
    );
  });

  it("maps upstream errors", async () => {
    const { events, finished } = await collect([
      'event: error\ndata: {"code":"rate_limited","message":"Slow down"}\n\n',
    ]);

    expect(finished).toBe(true);
    expect(events).toEqual([
      { type: "error", code: "rate_limited", message: "Slow down" },
    ]);
  });

  it("turns unreadable JSON into a retryable stream error", async () => {
    const { events } = await collect(["event: token\ndata: not-json\n\n"]);

    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ type: "error", code: "invalid_stream" });
  });

  it("returns false when the stream ends without a terminal event", async () => {
    const { events, finished } = await collect([
      'event: token\ndata: {"delta":"partial"}\n\n',
    ]);

    expect(events).toEqual([{ type: "token", delta: "partial" }]);
    expect(finished).toBe(false);
  });

  it("rejects when the stream is aborted", async () => {
    const controller = new AbortController();
    controller.abort();
    const stream = new ReadableStream<Uint8Array>({
      start() {},
    });

    await expect(
      consumeSSE(stream, () => undefined, controller.signal),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});
