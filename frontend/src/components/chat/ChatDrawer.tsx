import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowDown, Check, Globe2, Headset, Plus, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { GuideAvatar } from "@/components/GuideAvatar";
import { ZellijPattern } from "@/components/ZellijPattern";
import { Button } from "@/components/ui/button";
import { hasExperience } from "@/data/experiences";
import { DialogDescription, DialogOverlay, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useChat } from "@/hooks/useChat";
import { cn, format } from "@/lib/utils";
import type { CatalogEntry, HealthResponse, Language } from "@/types";

import { CharacterStage } from "./CharacterStage";
import { ChatComposer } from "./ChatComposer";
import { ChatMessageBubble } from "./ChatMessageBubble";

interface ChatDrawerProps {
  contextId: string | null;
  entry: CatalogEntry | null;
  health: HealthResponse | null;
  onClose: () => void;
  onOpenExperience: (cityId: string) => void;
}

const languageOptions: Language[] = ["en", "fr", "ar", "darija"];

export function ChatDrawer({
  contextId,
  entry,
  health,
  onClose,
  onOpenExperience,
}: ChatDrawerProps) {
  const { language, setLanguage, t } = useLanguage();
  const chat = useChat({
    contextId: entry ? contextId : null,
    entry,
    language,
  });
  const [input, setInput] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [reaction, setReaction] = useState<string | null>(null);
  const [showJump, setShowJump] = useState(false);
  const [open, setOpen] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);
  const forceScrollRef = useRef(true);
  const reactionTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const persona = entry?.persona.name[language] ?? "";
  const city = entry?.names[language] ?? "";
  const suggestions = entry?.suggestions[language] ?? [];

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current !== null) {
        window.clearTimeout(reactionTimerRef.current);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    if (forceScrollRef.current || nearBottomRef.current) {
      node.scrollTop = node.scrollHeight;
      forceScrollRef.current = false;
    }
  }, [chat.messages, chat.status]);

  const lastAssistantIndex = useMemo(() => {
    for (let index = chat.messages.length - 1; index >= 0; index -= 1) {
      if (chat.messages[index]?.role === "assistant") return index;
    }
    return -1;
  }, [chat.messages]);

  if (!contextId || !entry) return null;

  function requestClose() {
    if (!open) return;
    setOpen(false);
    closeTimerRef.current = window.setTimeout(onClose, 230);
  }

  function scrollToBottom() {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
    nearBottomRef.current = true;
    setShowJump(false);
  }

  function handleScroll() {
    const node = scrollRef.current;
    if (!node) return;
    const atBottom = node.scrollHeight - node.scrollTop - node.clientHeight < 84;
    nearBottomRef.current = atBottom;
    setShowJump(!atBottom);
  }

  function handleSend() {
    if (!input.trim() || chat.streaming) return;
    forceScrollRef.current = true;
    chat.send(input);
    setInput("");
  }

  function sendSuggestion(question: string) {
    if (chat.streaming) return;
    forceScrollRef.current = true;
    chat.send(question);
    setInput("");
  }

  function handleReact() {
    const reactions = t.character.reactions;
    const line = reactions[Math.floor(Math.random() * reactions.length)] ?? reactions[0];
    setReaction(line);
    chat.celebrate();
    if (reactionTimerRef.current !== null) {
      window.clearTimeout(reactionTimerRef.current);
    }
    reactionTimerRef.current = window.setTimeout(() => {
      setReaction(null);
      reactionTimerRef.current = null;
    }, 2600);
  }

  function handleReset() {
    chat.reset();
    setInput("");
    setConfirmReset(false);
    forceScrollRef.current = true;
  }

  const modeLabel =
    health?.mode === "mock"
      ? t.chat.modeMock
      : health?.mode === "unconfigured"
        ? t.chat.modeUnconfigured
        : t.chat.modeLive;
  const modeTone =
    health?.mode === "mock"
      ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
      : health?.mode === "unconfigured"
        ? "border-destructive/25 bg-destructive/10 text-destructive"
        : "border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300";

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) requestClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogOverlay />
        <DialogPrimitive.Content
          className={cn(
            "fixed inset-x-0 bottom-0 top-auto z-50 flex h-[92svh] h-[92dvh] max-h-[920px] w-full flex-col overflow-hidden rounded-t-[2rem] border border-border border-b-0 bg-card p-0 text-card-foreground shadow-[0_-30px_100px_-40px_rgba(27,27,47,0.65)] outline-none",
            "data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in",
            "sm:inset-y-0 sm:bottom-auto sm:left-auto sm:right-0 sm:top-0 sm:h-[100dvh] sm:max-h-none sm:w-[min(580px,94vw)] sm:translate-x-0 sm:translate-y-0 sm:rounded-l-[2rem] sm:rounded-r-none sm:border-y-0 sm:border-r-0 sm:shadow-[-40px_0_120px_-60px_rgba(27,27,47,0.75)] sm:data-[state=closed]:animate-drawer-out sm:data-[state=open]:animate-drawer-in",
          )}
        >
          <DialogTitle className="sr-only">{format(t.chat.cityContext, { city })}</DialogTitle>
          <DialogDescription className="sr-only">{t.chat.subtitle}</DialogDescription>

          <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-border sm:hidden" />

          <header className="relative z-30 shrink-0 border-b border-border bg-[linear-gradient(180deg,color-mix(in_srgb,var(--cream-deep)_72%,var(--card)),var(--card))]">
            <div className="relative overflow-hidden">
              <ZellijPattern className="text-zellij" opacity={0.06} tile={56} />
              <div className="relative flex items-center gap-2.5 px-3 py-2.5 sm:px-4 sm:py-3">
                <GuideAvatar
                  name={persona}
                  city={city}
                  accent={entry.id === "morocco" ? "var(--terracotta)" : undefined}
                  variant={entry.id === "morocco" ? "main" : "city"}
                  size="md"
                  decorative
                  className="border-terracotta/20"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="font-sans text-[0.55rem] font-bold uppercase tracking-[0.18em] text-terracotta">
                      {t.chat.title}
                    </p>
                    <span
                      className={cn(
                        "rounded-full border px-1.5 py-0.5 font-sans text-[0.5rem] font-semibold",
                        modeTone,
                      )}
                      title={
                        health?.mode === "mock"
                          ? t.chat.mockNote
                          : health?.mode === "unconfigured"
                            ? t.chat.unconfiguredNote
                            : undefined
                      }
                    >
                      {modeLabel}
                    </span>
                  </div>
                  <h2 className="mt-0.5 truncate font-display text-lg font-semibold leading-tight sm:text-xl">
                    {persona}{" "}
                    <span className="font-sans text-xs font-medium text-muted-foreground">
                      · {city}
                    </span>
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1 truncate font-sans text-[0.58rem] text-muted-foreground">
                    <Check className="size-2.5" />
                    {t.chat.saved}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-0.5">
                  <label
                    className="relative flex h-8 items-center gap-1 rounded-full border border-border bg-card px-2 text-muted-foreground focus-within:ring-2 focus-within:ring-ring"
                    title={t.language.label}
                  >
                    <Globe2 className="size-3.5" />
                    <select
                      value={language}
                      onChange={(event) => {
                        setReaction(null);
                        setLanguage(event.target.value as Language);
                      }}
                      aria-label={t.language.label}
                      className="h-7 cursor-pointer appearance-none bg-transparent pe-1 font-sans text-[0.62rem] font-bold text-foreground outline-none"
                    >
                      {languageOptions.map((option) => (
                        <option key={option} value={option}>
                          {t.language.short[option]}
                        </option>
                      ))}
                    </select>
                  </label>
                  {hasExperience(entry.id) ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onOpenExperience(entry.id)}
                      aria-label={t.experience.start}
                      title={t.experience.badge}
                    >
                      <Headset className="size-4 text-terracotta" />
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setConfirmReset(true)}
                    disabled={chat.messages.length === 0}
                    aria-label={t.chat.newChat}
                    title={t.chat.newChat}
                  >
                    <Plus className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={requestClose}
                    aria-label={t.chat.closeAria}
                    title={t.chat.close}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              </div>
            </div>

            {confirmReset ? (
              <div
                className="absolute inset-x-3 top-[calc(100%+0.4rem)] z-50 rounded-2xl border border-border bg-card p-3 shadow-[0_18px_50px_-30px_rgba(27,27,47,0.7)]"
                role="alertdialog"
                aria-label={t.chat.resetTitle}
              >
                <p className="font-display text-sm font-semibold">{t.chat.resetTitle}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {format(t.chat.resetBody, { name: persona })}
                </p>
                <div className="mt-2.5 flex justify-end gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8"
                    onClick={() => setConfirmReset(false)}
                  >
                    {t.chat.resetCancel}
                  </Button>
                  <Button
                    type="button"
                    variant="terracotta"
                    size="sm"
                    className="h-8"
                    autoFocus
                    onClick={handleReset}
                  >
                    {t.chat.resetConfirm}
                  </Button>
                </div>
              </div>
            ) : null}
          </header>

          <CharacterStage
            entry={entry}
            characterState={chat.characterState}
            reaction={reaction}
            isStreaming={chat.status === "streaming"}
            isThinking={chat.status === "thinking"}
            onReact={handleReact}
          />

          <div className="flex min-h-0 flex-1 flex-col">
            <div className="relative min-h-0 flex-1">
              <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="chat-scroll h-full overflow-y-auto overscroll-contain bg-[linear-gradient(180deg,color-mix(in_srgb,var(--cream-deep)_28%,var(--card)),var(--card)_38%)] px-3 py-3 sm:px-4"
              >
                <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
                  {health?.mode === "mock" ? (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-3 py-2 text-[0.66rem] leading-relaxed text-amber-800 dark:text-amber-200">
                      <Sparkles className="mt-0.5 size-3.5 shrink-0" />
                      <span>{t.chat.mockNote}</span>
                    </div>
                  ) : null}
                  {health?.mode === "unconfigured" ? (
                    <div className="rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3 py-2 text-[0.66rem] leading-relaxed text-destructive">
                      {t.chat.unconfiguredNote}
                    </div>
                  ) : null}

                  {chat.restored && chat.messages.length > 0 ? (
                    <p className="flex items-center justify-center gap-1 font-sans text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      <Check className="size-3" />
                      {t.chat.restored}
                    </p>
                  ) : null}

                  {chat.messages.length === 0 ? (
                    <div className="rounded-2xl border border-border bg-background/60 p-3">
                      <p className="font-sans text-[0.6rem] font-bold uppercase tracking-[0.16em] text-terracotta">
                        {t.chat.suggestions}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {suggestions.map((question) => (
                          <button
                            key={question}
                            type="button"
                            onClick={() => sendSuggestion(question)}
                            disabled={chat.streaming}
                            className="rounded-full border border-border bg-card px-2.5 py-1.5 text-start font-sans text-[0.68rem] leading-snug text-foreground transition hover:border-terracotta/35 hover:bg-terracotta/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                          >
                            {question}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {chat.messages.map((message, index) => (
                    <ChatMessageBubble
                      key={message.id}
                      message={message}
                      entry={entry}
                      canRetry={
                        index === lastAssistantIndex &&
                        message.status !== "streaming" &&
                        (message.status === "error" || message.status === "interrupted")
                      }
                      onRetry={chat.retry}
                    />
                  ))}

                  <p className="sr-only" role="status" aria-live="polite">
                    {chat.characterState === "thinking"
                      ? t.chat.thinking
                      : chat.characterState === "talking"
                        ? t.chat.typing
                        : ""}
                  </p>
                </div>
              </div>

              {showJump ? (
                <button
                  type="button"
                  onClick={scrollToBottom}
                  className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 font-sans text-[0.62rem] font-semibold text-foreground shadow-[0_10px_30px_-14px_rgba(27,27,47,0.6)] transition hover:border-foreground/25"
                >
                  <ArrowDown className="size-3" />
                  {t.chat.scrollLatest}
                </button>
              ) : null}
            </div>

            <ChatComposer
              value={input}
              onChange={(value) => {
                setInput(value);
                chat.notifyTyping(value.trim().length > 0);
              }}
              onSend={handleSend}
              onStop={chat.stop}
              streaming={chat.streaming}
              persona={persona}
              city={city}
            />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
