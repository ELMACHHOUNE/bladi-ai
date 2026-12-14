import { AlertCircle, Check, Copy, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown, { type Components, type UrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";

import { GuideAvatar } from "@/components/GuideAvatar";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";
import type { CatalogEntry, ChatMessage } from "@/types";

const safeUrlTransform: UrlTransform = (url) => (/^(https?:\/\/|mailto:)/i.test(url) ? url : "");

const markdownComponents: Components = {
  a({ href, children }) {
    if (!href || !/^(https?:\/\/|mailto:)/i.test(href)) {
      return <span>{children}</span>;
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer nofollow">
        {children}
      </a>
    );
  },
  pre({ children }) {
    return (
      <pre className="my-3 overflow-x-auto rounded-xl bg-foreground/[0.06] p-3 text-xs">
        {children}
      </pre>
    );
  },
};

function getErrorText(
  code: string | undefined,
  fallback: string | undefined,
  errors: Record<string, string>,
) {
  if (code && errors[code]) return errors[code];
  if (fallback) return fallback;
  return errors.generic;
}

interface ChatMessageBubbleProps {
  message: ChatMessage;
  entry: CatalogEntry;
  canRetry: boolean;
  onRetry: () => void;
}

export function ChatMessageBubble({ message, entry, canRetry, onRetry }: ChatMessageBubbleProps) {
  const { language, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);
  const isUser = message.role === "user";
  const persona = entry.persona.name[language];
  const city = entry.names[language];
  const isTyping = !isUser && message.status === "streaming" && message.content.length === 0;
  const isStreaming = !isUser && message.status === "streaming";
  const isError = !isUser && message.status === "error";
  const isInterrupted = !isUser && message.status === "interrupted";
  const errors = t.errors as unknown as Record<string, string>;
  const errorText = getErrorText(message.errorCode, isError ? t.errors.generic : undefined, errors);

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={cn("flex w-full gap-2", isUser ? "justify-end" : "justify-start")}>
      {!isUser ? (
        <GuideAvatar
          name={persona}
          city={city}
          cityId={entry.id}
          accent={entry.id === "morocco" ? "var(--terracotta)" : undefined}
          variant={entry.id === "morocco" ? "main" : "city"}
          size="sm"
          decorative
          className="mt-1 shrink-0 border-border/80 shadow-[0_8px_18px_-14px_rgba(27,27,47,0.6)]"
        />
      ) : null}

      <div className={cn("flex max-w-[86%] flex-col gap-1", isUser && "items-end")}>
        <span className="px-1 font-sans text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {isUser ? t.chat.you : persona}
        </span>

        <div
          className={cn(
            "relative rounded-2xl px-3.5 py-2.5 text-sm leading-6",
            isUser
              ? "rounded-ee-md bg-ink text-background shadow-[0_10px_24px_-20px_rgba(27,27,47,0.8)]"
              : "rounded-es-md border border-border bg-card text-foreground shadow-[0_14px_34px_-30px_rgba(27,27,47,0.7)]",
          )}
        >
          {isTyping ? (
            <span
              className="flex h-6 items-center gap-1"
              aria-label={t.chat.thinking}
              role="status"
            >
              {[0, 1, 2].map((index) => (
                <span
                  key={index}
                  className="size-1.5 rounded-full bg-terracotta/70 motion-safe:animate-bounce"
                  style={{ animationDelay: `${index * 120}ms` }}
                />
              ))}
            </span>
          ) : isUser ? (
            <p dir="auto" className="whitespace-pre-wrap break-words">
              {message.content}
            </p>
          ) : message.content ? (
            <div dir="auto" className="markdown-answer break-words">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
                urlTransform={safeUrlTransform}
                skipHtml
              >
                {message.content}
              </ReactMarkdown>
              {isStreaming ? (
                <span
                  className="ms-1 inline-block h-4 w-1.5 animate-caret rounded-sm bg-terracotta align-[-2px]"
                  aria-hidden="true"
                />
              ) : null}
            </div>
          ) : null}

          {isError || isInterrupted ? (
            <div
              className={cn(
                "mt-2 rounded-xl border px-2.5 py-2 text-xs leading-relaxed",
                isError
                  ? "border-destructive/20 bg-destructive/[0.06] text-destructive"
                  : "border-border bg-muted/60 text-muted-foreground",
              )}
              role="status"
            >
              <span className="flex items-start gap-1.5">
                {isError ? <AlertCircle className="mt-0.5 size-3.5 shrink-0" /> : null}
                <span>{isError ? errorText : t.chat.interrupted}</span>
              </span>
              {canRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-1.5 inline-flex items-center gap-1 font-sans text-[0.66rem] font-bold underline underline-offset-4"
                >
                  <RotateCcw className="size-3" />
                  {t.chat.errorRetry}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        {!isUser && message.content && message.status !== "streaming" ? (
          <div className="flex items-center gap-2 px-1">
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1 font-sans text-[0.62rem] font-semibold text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={t.chat.copyAria}
            >
              {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
              {copied ? t.common.copied : t.common.copy}
            </button>
            {canRetry && (isError || isInterrupted) ? (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1 font-sans text-[0.62rem] font-semibold text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3" />
                {t.chat.retry}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
