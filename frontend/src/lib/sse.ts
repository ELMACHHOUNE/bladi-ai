import type { StreamEvent } from "@/types";

interface RawSSEEvent {
  event: string;
  data: string;
}

const BOUNDARY = /\r\n\r\n|\n\n|\r\r/;

function parseBlock(block: string): RawSSEEvent | null {
  if (!block.trim()) return null;
  let event = "message";
  const data: string[] = [];

  for (const line of block.split(/\r\n|\n|\r/)) {
    if (!line || line.startsWith(":")) continue;
    const separator = line.indexOf(":");
    const field = separator === -1 ? line : line.slice(0, separator);
    let value = separator === -1 ? "" : line.slice(separator + 1);
    if (value.startsWith(" ")) value = value.slice(1);

    if (field === "event") event = value;
    if (field === "data") data.push(value);
  }

  if (data.length === 0) return null;
  return { event, data: data.join("\n") };
}

export class SSEParser {
  private buffer = "";

  feed(text: string): RawSSEEvent[] {
    this.buffer += text;
    const events: RawSSEEvent[] = [];

    let match = BOUNDARY.exec(this.buffer);
    while (match && match.index !== undefined) {
      const block = this.buffer.slice(0, match.index);
      this.buffer = this.buffer.slice(match.index + match[0].length);
      const parsed = parseBlock(block);
      if (parsed) events.push(parsed);
      match = BOUNDARY.exec(this.buffer);
    }

    return events;
  }

  flush(): RawSSEEvent[] {
    const block = this.buffer;
    this.buffer = "";
    const parsed = parseBlock(block);
    return parsed ? [parsed] : [];
  }
}

function toStreamEvent(raw: RawSSEEvent): StreamEvent | null {
  if (raw.data === "[DONE]") {
    return { type: "done", finish_reason: "stop" };
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw.data);
  } catch {
    return {
      type: "error",
      code: "invalid_stream",
      message: "The guide sent an unreadable response. Please retry.",
    };
  }

  if (typeof payload !== "object" || payload === null) return null;
  const data = payload as Record<string, unknown>;

  if (raw.event === "token") {
    return typeof data.delta === "string" ? { type: "token", delta: data.delta } : null;
  }

  if (raw.event === "done") {
    return {
      type: "done",
      model: typeof data.model === "string" ? data.model : null,
      finish_reason: typeof data.finish_reason === "string" ? data.finish_reason : null,
      usage:
        typeof data.usage === "object" && data.usage !== null
          ? (data.usage as Record<string, number | string>)
          : null,
      elapsed_ms: typeof data.elapsed_ms === "number" ? data.elapsed_ms : null,
    };
  }

  if (raw.event === "error") {
    return {
      type: "error",
      code: typeof data.code === "string" ? data.code : "upstream_error",
      message:
        typeof data.message === "string"
          ? data.message
          : "The guide could not finish this answer. Please retry.",
    };
  }

  return null;
}

export async function consumeSSE(
  stream: ReadableStream<Uint8Array>,
  onEvent: (event: StreamEvent) => void,
  signal?: AbortSignal,
) {
  const reader = stream.getReader();
  const decoder = new TextDecoder("utf-8");
  const parser = new SSEParser();
  let finished = false;

  const emit = (raw: RawSSEEvent[]) => {
    for (const item of raw) {
      if (finished) break;
      const event = toStreamEvent(item);
      if (!event) continue;
      onEvent(event);
      if (event.type === "done" || event.type === "error") finished = true;
    }
  };

  try {
    while (!finished) {
      if (signal?.aborted) {
        throw new DOMException("The request was aborted", "AbortError");
      }
      const { done, value } = await reader.read();
      if (done) break;
      emit(parser.feed(decoder.decode(value, { stream: true })));
    }
    if (!finished) {
      emit(parser.feed(decoder.decode()));
      emit(parser.flush());
    }
  } finally {
    if (finished) {
      await reader.cancel().catch(() => undefined);
    }
    reader.releaseLock();
  }

  return finished;
}
