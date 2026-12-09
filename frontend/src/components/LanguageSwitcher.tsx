import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";
import type { Language } from "@/types";

const options: Language[] = ["en", "fr", "ar", "darija"];

export function LanguageSwitcher({
  className,
  selectClassName,
}: {
  className?: string;
  selectClassName?: string;
}) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <>
      <div
        className={cn(
          "hidden items-center gap-0.5 rounded-full border border-border bg-card/70 p-1 sm:flex",
          className,
        )}
        role="group"
        aria-label={t.language.label}
      >
        {options.map((option) => {
          const active = option === language;
          return (
            <button
              key={option}
              type="button"
              onClick={() => setLanguage(option)}
              aria-pressed={active}
              title={t.language[option]}
              className={cn(
                "grid h-7 min-w-8 place-items-center rounded-full px-1.5 font-sans text-[0.66rem] font-bold tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
                option === "ar" && "font-arabic text-[0.78rem] tracking-normal",
              )}
            >
              {t.language.short[option]}
            </button>
          );
        })}
      </div>
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value as Language)}
        aria-label={t.language.label}
        className={cn(
          "h-9 rounded-full border border-border bg-card px-2 font-sans text-xs font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden",
          selectClassName,
        )}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {t.language[option]}
          </option>
        ))}
      </select>
    </>
  );
}
