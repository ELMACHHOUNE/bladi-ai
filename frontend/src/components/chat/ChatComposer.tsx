import { ArrowUp, Square } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/i18n/LanguageProvider";
import { format } from "@/lib/utils";

const MAX_LENGTH = 1500;

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  streaming: boolean;
  persona: string;
  city: string;
}

export function ChatComposer({
  value,
  onChange,
  onSend,
  onStop,
  streaming,
  persona,
  city,
}: ChatComposerProps) {
  const { t } = useLanguage();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [value]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (!streaming && value.trim()) onSend();
  }

  const remaining = MAX_LENGTH - value.length;

  return (
    <div className="shrink-0 border-t border-border bg-card px-3 pb-[max(0.7rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-18px_40px_-38px_rgba(27,27,47,0.55)] sm:px-4">
      <div className="relative rounded-[1.6rem] border border-border bg-background p-1.5 shadow-[inset_0_1px_2px_rgba(27,27,47,0.04)] transition focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-ring/15">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value.slice(0, MAX_LENGTH))}
          onKeyDown={handleKeyDown}
          rows={1}
          dir="auto"
          aria-label={format(t.chat.inputPlaceholder, { name: persona, city })}
          placeholder={format(t.chat.inputPlaceholder, { name: persona, city })}
          className="max-h-40 min-h-10 w-full border-0 bg-transparent px-3 py-2.5 pe-12 text-sm focus-visible:border-transparent focus-visible:ring-0"
        />
        <div className="absolute bottom-1.5 end-1.5">
          {streaming ? (
            <Button
              type="button"
              size="icon"
              onClick={onStop}
              aria-label={t.chat.stopAria}
              title={t.chat.stop}
              className="size-9 rounded-full bg-foreground text-background hover:bg-foreground/90"
            >
              <Square className="size-3.5 fill-current" />
            </Button>
          ) : (
            <Button
              type="button"
              size="icon"
              onClick={onSend}
              disabled={!value.trim()}
              aria-label={t.chat.sendAria}
              title={t.chat.send}
              className="size-9 rounded-full"
            >
              <ArrowUp className="size-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2 px-1">
        <span className="hidden font-sans text-[0.56rem] text-muted-foreground sm:inline">
          {t.chat.inputHint}
        </span>
        <span className="font-sans text-[0.56rem] text-muted-foreground">
          {remaining < 180 ? `${remaining}` : ""}
        </span>
      </div>
      <p className="mt-1 px-1 text-center font-sans text-[0.55rem] leading-relaxed text-muted-foreground">
        {t.chat.powered}
      </p>
    </div>
  );
}
