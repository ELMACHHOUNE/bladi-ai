import type {
  CatalogResponse,
  HealthResponse,
  HistoryMessage,
  Language,
  StreamEvent,
  VoiceGender,
} from "@/types";
import { consumeSSE } from "@/lib/sse";

/**
 * Resolve the backend API base. `VITE_API_BASE_URL` holds just the backend
 * origin (e.g. `https://bladi-ai-backend.vercel.app`); the `/api` prefix is added
 * here. Relative values keep the Vite dev proxy / same-origin setup.
 */
export function resolveApiBase(raw: string | undefined): string {
  const value = (raw ?? "").trim().replace(/\/+$/, "");
  if (!value) return "/api";
  return value.endsWith("/api") ? value : `${value}/api`;
}

const API_BASE = resolveApiBase(import.meta.env.VITE_API_BASE_URL);

export async function fetchNarration(
  text: string,
  lang: string,
  voice: VoiceGender,
  signal: AbortSignal,
) {
  const response = await fetch(`${API_BASE}/speech`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, lang, voice }),
    signal,
  });
  if (!response.ok) throw new Error("Narration unavailable");
  return response.blob();
}

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly retryable: boolean;

  constructor(code: string, message: string, status = 0, retryable = false) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

interface ErrorEnvelope {
  error?: {
    code?: string;
    message?: string;
    retryable?: boolean;
  };
}

async function readError(response: Response): Promise<ApiError> {
  try {
    const payload = (await response.json()) as ErrorEnvelope;
    const detail = payload.error;
    return new ApiError(
      detail?.code ?? "http_error",
      detail?.message ?? `Request failed with status ${response.status}`,
      response.status,
      detail?.retryable ?? response.status >= 500,
    );
  } catch {
    return new ApiError(
      "http_error",
      `Request failed with status ${response.status}`,
      response.status,
      response.status >= 500,
    );
  }
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError("network", "The server could not be reached.", 0, true);
  }

  if (!response.ok) throw await readError(response);
  return (await response.json()) as T;
}

export function fetchCatalog(signal?: AbortSignal) {
  return getJson<CatalogResponse>("/cities", signal);
}

export function fetchHealth(signal?: AbortSignal) {
  return getJson<HealthResponse>("/health", signal);
}

interface StreamChatOptions {
  cityId: string;
  language: Language;
  message: string;
  history: HistoryMessage[];
  signal?: AbortSignal;
  onEvent: (event: StreamEvent) => void;
}

export async function streamChat({
  cityId,
  language,
  message,
  history,
  signal,
  onEvent,
}: StreamChatOptions) {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/chat?stream=true`, {
      method: "POST",
      headers: {
        Accept: "text/event-stream",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        city_id: cityId,
        language,
        message,
        history,
      }),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError("network", "The server could not be reached.", 0, true);
  }

  if (!response.ok) throw await readError(response);
  if (!response.body) {
    throw new ApiError("empty_stream", "The server returned an empty stream.", 502, true);
  }

  const finished = await consumeSSE(response.body, onEvent, signal);
  if (!finished) {
    throw new ApiError(
      "stream_incomplete",
      "The guide's answer ended before it was complete. Please retry.",
      502,
      true,
    );
  }
}
