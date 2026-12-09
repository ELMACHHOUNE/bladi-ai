import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError, streamChat } from "@/lib/api";
import { clearHistory, loadHistory, saveHistory, toApiHistory } from "@/lib/storage";
import { createId } from "@/lib/utils";
import type {
  CatalogEntry,
  CharacterState,
  ChatError,
  ChatMessage,
  ChatStatus,
  Language,
  StreamEvent,
} from "@/types";

interface UseChatOptions {
  contextId: string | null;
  entry: CatalogEntry | null;
  language: Language;
}

type MessageUpdater =
  | ChatMessage[]
  | ((current: ChatMessage[]) => ChatMessage[]);

export function useChat({ contextId, entry, language }: UseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [characterState, setCharacterState] = useState<CharacterState>("idle");
  const [error, setError] = useState<ChatError | null>(null);
  const [restored, setRestored] = useState(false);

  const messagesRef = useRef<ChatMessage[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const contextRef = useRef<string | null>(contextId);
  const languageRef = useRef(language);
  const entryRef = useRef<CatalogEntry | null>(entry);
  const greetingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    entryRef.current = entry;
  }, [entry]);

  const updateMessages = useCallback((updater: MessageUpdater) => {
    const next =
      typeof updater === "function" ? updater(messagesRef.current) : updater;
    messagesRef.current = next;
    setMessages(next);
    return next;
  }, []);

  const clearGreetingTimer = useCallback(() => {
    if (greetingTimerRef.current !== null) {
      window.clearTimeout(greetingTimerRef.current);
      greetingTimerRef.current = null;
    }
  }, []);

  const flashGreeting = useCallback(() => {
    clearGreetingTimer();
    setCharacterState("greeting");
    greetingTimerRef.current = window.setTimeout(() => {
      setCharacterState((current) => (current === "greeting" ? "idle" : current));
      greetingTimerRef.current = null;
    }, 1750);
  }, [clearGreetingTimer]);

  useEffect(() => {
    contextRef.current = contextId;
    abortRef.current?.abort();
    abortRef.current = null;
    requestIdRef.current += 1;
    setError(null);
    setStatus("idle");
    setRestored(false);

    if (!contextId) {
      updateMessages([]);
      setCharacterState("idle");
      return;
    }

    const stored = loadHistory(contextId);
    updateMessages(stored);
    setRestored(stored.length > 0);
    flashGreeting();

    return () => {
      clearGreetingTimer();
      abortRef.current?.abort();
      const currentContext = contextId;
      if (currentContext) {
        const hasStreaming = messagesRef.current.some(
          (message) => message.status === "streaming",
        );
        if (hasStreaming) {
          saveHistory(
            currentContext,
            messagesRef.current.map((message) =>
              message.status === "streaming"
                ? { ...message, status: "interrupted" as const }
                : message,
            ),
          );
        }
      }
    };
  }, [clearGreetingTimer, contextId, flashGreeting, updateMessages]);

  const settle = useCallback(
    (
      requestId: number,
      targetContext: string,
      assistantId: string,
      nextStatus: "complete" | "error" | "interrupted",
      errorCode?: string,
    ) => {
      if (requestId !== requestIdRef.current || targetContext !== contextRef.current) {
        return;
      }
      const next = updateMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? { ...message, status: nextStatus, errorCode }
            : message,
        ),
      );
      saveHistory(targetContext, next);
    },
    [updateMessages],
  );

  const runStream = useCallback(
    async (assistantId: string, text: string, history: ChatMessage[]) => {
      const targetContext = contextRef.current;
      const targetEntry = entryRef.current;
      if (!targetContext || !targetEntry) return;

      const controller = new AbortController();
      abortRef.current = controller;
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      try {
        await streamChat({
          cityId: targetContext,
          language: languageRef.current,
          message: text,
          history: toApiHistory(history, 10),
          signal: controller.signal,
          onEvent: (event: StreamEvent) => {
            if (
              requestId !== requestIdRef.current ||
              targetContext !== contextRef.current
            ) {
              return;
            }

            if (event.type === "token") {
              setStatus("streaming");
              setCharacterState("talking");
              updateMessages((current) =>
                current.map((message) =>
                  message.id === assistantId
                    ? {
                        ...message,
                        content: message.content + event.delta,
                        status: "streaming",
                      }
                    : message,
                ),
              );
              return;
            }

            if (event.type === "done") {
              settle(requestId, targetContext, assistantId, "complete");
              setStatus("idle");
              setCharacterState("idle");
              setError(null);
              return;
            }

            setError({
              code: event.code,
              message: event.message,
              retryable: true,
            });
            settle(requestId, targetContext, assistantId, "error", event.code);
            setStatus("error");
            setCharacterState("error");
          },
        });
      } catch (caught) {
        if (requestId !== requestIdRef.current || targetContext !== contextRef.current) {
          return;
        }

        if (caught instanceof DOMException && caught.name === "AbortError") {
          settle(requestId, targetContext, assistantId, "interrupted");
          setStatus("interrupted");
          setCharacterState("idle");
          setError(null);
          return;
        }

        const code = caught instanceof ApiError ? caught.code : "network";
        const message =
          caught instanceof Error
            ? caught.message
            : "The guide could not answer. Please retry.";
        setError({
          code,
          message,
          retryable: caught instanceof ApiError ? caught.retryable : true,
        });
        settle(requestId, targetContext, assistantId, "error", code);
        setStatus("error");
        setCharacterState("error");
      } finally {
        if (requestId === requestIdRef.current) {
          abortRef.current = null;
        }
      }
    },
    [settle, updateMessages],
  );

  const send = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      const targetContext = contextRef.current;
      if (
        !text ||
        !targetContext ||
        status === "thinking" ||
        status === "streaming"
      ) {
        return;
      }

      const history = messagesRef.current;
      const userMessage: ChatMessage = {
        id: createId(),
        role: "user",
        content: text,
        status: "complete",
        createdAt: Date.now(),
      };
      const assistantMessage: ChatMessage = {
        id: createId(),
        role: "assistant",
        content: "",
        status: "streaming",
        createdAt: Date.now(),
      };

      const next = [...history, userMessage, assistantMessage];
      updateMessages(next);
      saveHistory(targetContext, next);
      setError(null);
      setStatus("thinking");
      setCharacterState("thinking");
      void runStream(assistantMessage.id, text, history);
    },
    [runStream, status, updateMessages],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const retry = useCallback(() => {
    if (status === "thinking" || status === "streaming") return;
    const current = messagesRef.current;
    let lastUserIndex = -1;
    for (let index = current.length - 1; index >= 0; index -= 1) {
      if (current[index]?.role === "user") {
        lastUserIndex = index;
        break;
      }
    }
    if (lastUserIndex === -1) return;

    const lastMessage = current.at(-1);
    if (
      !lastMessage ||
      lastMessage.role !== "assistant" ||
      (lastMessage.status !== "error" && lastMessage.status !== "interrupted")
    ) {
      return;
    }

    const userMessage = current[lastUserIndex];
    if (!userMessage) return;

    const assistantMessage: ChatMessage = {
      id: createId(),
      role: "assistant",
      content: "",
      status: "streaming",
      createdAt: Date.now(),
    };
    const next = [...current.slice(0, lastUserIndex + 1), assistantMessage];
    updateMessages(next);
    saveHistory(contextRef.current ?? "", next);
    setError(null);
    setStatus("thinking");
    setCharacterState("thinking");
    void runStream(assistantMessage.id, userMessage.content, current.slice(0, lastUserIndex));
  }, [runStream, status, updateMessages]);

  const reset = useCallback(() => {
    const targetContext = contextRef.current;
    requestIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    if (targetContext) clearHistory(targetContext);
    updateMessages([]);
    setStatus("idle");
    setError(null);
    setRestored(false);
    flashGreeting();
  }, [flashGreeting, updateMessages]);

  const notifyTyping = useCallback(
    (typing: boolean) => {
      if (status === "thinking" || status === "streaming") {
        return;
      }
      setCharacterState(typing ? "listening" : "idle");
    },
    [status],
  );

  const celebrate = useCallback(() => {
    if (status === "thinking" || status === "streaming") return;
    flashGreeting();
  }, [flashGreeting, status]);

  const dismissError = useCallback(() => {
    setError(null);
    setStatus((current) => (current === "error" ? "idle" : current));
    setCharacterState((current) => (current === "error" ? "idle" : current));
  }, []);

  return {
    messages,
    status,
    characterState,
    error,
    restored,
    streaming: status === "thinking" || status === "streaming",
    send,
    stop,
    retry,
    reset,
    notifyTyping,
    celebrate,
    dismissError,
  };
}
