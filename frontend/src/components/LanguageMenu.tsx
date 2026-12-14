import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { LanguageFlag } from "@/components/LanguageFlags";
import { languageOptions } from "@/i18n/languages";
import { useLanguage } from "@/i18n/LanguageProvider";
import { languageNames } from "@/i18n/strings";
import { cn } from "@/lib/utils";
import type { Language } from "@/types";

export function LanguageMenu({
  triggerClassName,
  showShort = true,
  onSelect,
}: {
  triggerClassName?: string;
  showShort?: boolean;
  onSelect?: (language: Language) => void;
}) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={t.language.label}
        title={t.language.label}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 font-sans text-[0.66rem] font-bold text-foreground outline-none transition-colors hover:border-terracotta/35 focus-visible:ring-2 focus-visible:ring-ring",
          triggerClassName,
        )}
      >
        <LanguageFlag language={language} />
        {showShort ? (
          <span className="max-[360px]:hidden">{t.language.short[language]}</span>
        ) : null}
        <ChevronDown
          className={cn(
            "size-3.5 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <div
          id={listId}
          role="listbox"
          aria-label={t.language.label}
          className="absolute end-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-2xl border border-border bg-card p-1 shadow-[0_18px_40px_-20px_rgba(27,27,47,0.45)]"
        >
          {languageOptions.map((option) => {
            const active = option === language;
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLanguage(option);
                  setOpen(false);
                  onSelect?.(option);
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start font-sans text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-foreground/[0.06] text-foreground"
                    : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground",
                )}
              >
                <LanguageFlag language={option} />
                <span className="flex-1 truncate">{languageNames[option]}</span>
                {active ? <Check className="size-3.5 text-terracotta" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
