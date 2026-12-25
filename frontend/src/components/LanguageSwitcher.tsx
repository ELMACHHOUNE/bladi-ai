import { LanguageFlag } from "@/components/LanguageFlags";
import { LanguageMenu } from "@/components/LanguageMenu";
import { languageOptions } from "@/i18n/languages";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({
  className,
  selectClassName,
  iconsOnly = false,
}: {
  className?: string;
  selectClassName?: string;
  iconsOnly?: boolean;
}) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <>
      <div
        className={cn(
          "items-center gap-1 rounded-full border border-border bg-card/70 p-1",
          iconsOnly ? "flex" : "hidden sm:flex",
          className,
        )}
        role="group"
        aria-label={t.language.label}
      >
        {languageOptions.map((option) => {
          const active = option === language;
          return (
            <button
              key={option}
              type="button"
              onClick={() => setLanguage(option)}
              aria-pressed={active}
              aria-label={t.language[option]}
              title={t.language[option]}
              className={cn(
                "grid size-7 place-items-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-foreground text-background"
                  : "opacity-60 saturate-[0.7] hover:opacity-100 hover:saturate-100",
              )}
            >
              <LanguageFlag language={option} />
            </button>
          );
        })}
      </div>
      {!iconsOnly && (
        <div className="sm:hidden">
          <LanguageMenu triggerClassName={selectClassName} />
        </div>
      )}
    </>
  );
}
