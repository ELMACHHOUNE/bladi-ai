import type { ChatMessage, HistoryMessage } from "@/types";

const STORAGE_PREFIX = "halqa.history.v1.";
const STORAGE_VERSION = 1;
const MAX_STORED_MESSAGES = 40;
const MAX_CONTENT_CHARS = 12000;

interface StoredConversation {
  version: number;
  contextId: string;
  updatedAt: number;
  messages: ChatMessage[];
}

function storageKey(contextId: string) {
  return `${STORAGE_PREFIX}${contextId}`;
}

function isSafeMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<ChatMessage>;
  return (
    typeof item.id === "string" &&
    (item.role === "user" || item.role === "assistant") &&
    typeof item.content === "string" &&
    item.content.length > 0 &&
    (item.status === "complete" ||
      item.status === "interrupted" ||
      item.status === "error" ||
      item.status === "streaming") &&
    typeof item.createdAt === "number" &&
    Number.isFinite(item.createdAt)
  );
}

export function loadHistory(contextId: string): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey(contextId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<StoredConversation>;
    if (parsed.version !== STORAGE_VERSION || parsed.contextId !== contextId) return [];
    if (!Array.isArray(parsed.messages)) return [];
    return parsed.messages
      .filter(isSafeMessage)
      .map((message) => ({
        ...message,
        content: message.content.slice(0, MAX_CONTENT_CHARS),
        status: message.status === "streaming" ? "interrupted" : message.status,
      }))
      .slice(-MAX_STORED_MESSAGES);
  } catch {
    return [];
  }
}

export function saveHistory(contextId: string, messages: ChatMessage[]) {
  if (typeof window === "undefined") return false;
  const safe = messages
    .filter(
      (message) =>
        message.content.trim().length > 0 &&
        (message.role === "user" || message.role === "assistant"),
    )
    .slice(-MAX_STORED_MESSAGES)
    .map((message) => ({
      ...message,
      content: message.content.slice(0, MAX_CONTENT_CHARS),
      status: message.status === "streaming" ? "interrupted" : message.status,
    }));

  try {
    if (safe.length === 0) {
      window.localStorage.removeItem(storageKey(contextId));
      return true;
    }
    const payload: StoredConversation = {
      version: STORAGE_VERSION,
      contextId,
      updatedAt: Date.now(),
      messages: safe,
    };
    window.localStorage.setItem(storageKey(contextId), JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearHistory(contextId: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(storageKey(contextId));
  } catch {
    /* storage can be unavailable */
  }
}

export function toApiHistory(messages: ChatMessage[], limit = 10): HistoryMessage[] {
  return messages
    .filter(
      (message) =>
        message.content.trim().length > 0 &&
        message.status !== "error" &&
        (message.role === "user" || message.role === "assistant"),
    )
    .slice(-limit)
    .map((message) => ({ role: message.role, content: message.content }));
}

export function formatStoredAt(timestamp: number, locale: string) {
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}
