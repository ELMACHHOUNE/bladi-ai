export type Language = "en" | "fr" | "ar" | "darija";

export type VoiceGender = "male" | "female";

export type Theme = "light" | "dark";

export interface LocalizedText {
  en: string;
  fr: string;
  ar: string;
  darija: string;
}

export interface LocalizedList {
  en: string[];
  fr: string[];
  ar: string[];
  darija: string[];
}

export interface Persona {
  name: LocalizedText;
  bio: string;
  style: string;
}

export interface SourceRef {
  label: string;
  url: string;
  verified_at: string | null;
}

export interface Facts {
  summary: string;
  history: string[];
  landmarks: string[];
  food: string[];
  crafts: string[];
  festivals: string[];
  tips: string[];
}

export interface CatalogEntryBase {
  id: string;
  names: LocalizedText;
  tagline: LocalizedText;
  persona: Persona;
  greetings: LocalizedText;
  suggestions: LocalizedList;
  facts: Facts;
  sources: SourceRef[];
  knowledge_status: "curated_verified" | "curated" | "unverified";
}

export interface CityEntry extends CatalogEntryBase {
  kind: "city" | "destination";
  region: string;
  lat: number;
  lng: number;
  accent: string;
  featured: boolean;
  portrait: boolean;
}

export interface ContextEntry extends CatalogEntryBase {
  kind: "context";
}

export type CatalogEntry = CityEntry | ContextEntry;

export interface CatalogMeta {
  updated_at: string;
  map_source: string;
  disclosure: string;
}

export interface CatalogResponse {
  meta: CatalogMeta;
  cities: CityEntry[];
  contexts: Record<string, ContextEntry>;
}

export type HealthMode = "live" | "mock" | "unconfigured";

export interface HealthResponse {
  status: string;
  app: string;
  version: string;
  mode: HealthMode;
  neural_speech?: boolean;
  model_configured: boolean;
}

export type HistoryRole = "user" | "assistant";

export interface HistoryMessage {
  role: HistoryRole;
  content: string;
}

export type ChatMessageStatus = "complete" | "streaming" | "interrupted" | "error";

export interface ChatMessage {
  id: string;
  role: HistoryRole;
  content: string;
  status: ChatMessageStatus;
  createdAt: number;
  errorCode?: string;
}

export type CharacterState = "idle" | "greeting" | "listening" | "thinking" | "talking" | "error";

export type ChatStatus = "idle" | "thinking" | "streaming" | "error" | "interrupted";

export interface ChatError {
  code: string;
  message: string;
  retryable: boolean;
}

export interface TokenEvent {
  type: "token";
  delta: string;
}

export interface DoneEvent {
  type: "done";
  model?: string | null;
  finish_reason?: string | null;
  usage?: Record<string, number | string> | null;
  elapsed_ms?: number | null;
}

export interface ErrorEvent {
  type: "error";
  code: string;
  message: string;
}

export type StreamEvent = TokenEvent | DoneEvent | ErrorEvent;

export type SpeechRecognitionErrorCode =
  "permission" | "no-speech" | "audio-capture" | "network" | "unsupported" | "start" | "unknown";

export interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternativeLike;
  [index: number]: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
  readonly confidence: number;
}

export interface SpeechRecognitionResultListLike {
  readonly length: number;
  item(index: number): SpeechRecognitionResultLike;
  [index: number]: SpeechRecognitionResultLike;
}

export interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

export interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
  readonly message?: string;
}

export interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

export type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

export interface MapPoint {
  x: number;
  y: number;
}

export interface CityPresentation {
  id: string;
  mapX: number;
  mapY: number;
  visual?: MapPoint;
  labelOffset?: MapPoint;
}
