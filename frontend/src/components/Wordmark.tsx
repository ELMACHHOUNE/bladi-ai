import { cn } from "@/lib/utils";
import { useLanguage } from "@/i18n/LanguageProvider";

import { ZellijStar } from "./ZellijPattern";

interface WordmarkProps {
  href?: string;
  compact?: boolean;
  inverse?: boolean;
  className?: string;
}

export function Wordmark({
  href = "#top",
  compact = false,
  inverse = false,
  className,
}: WordmarkProps) {
  const { t } = useLanguage();

  return (
    <a
      href={href}
      aria-label={t.nav.home}
      className={cn(
        "group flex items-center gap-3 text-foreground",
        inverse && "text-cream",
        className,
      )}
    >
      <span className="relative grid size-10 shrink-0 place-items-center rounded-full border border-primary/25 bg-primary text-primary-foreground shadow-[0_6px_18px_-12px_rgba(30,58,138,0.8)] transition-transform duration-300 group-hover:rotate-12">
        <ZellijStar className="size-5" />
        <span className="absolute inset-[3px] rounded-full border border-primary-foreground/20" />
      </span>
      <span className={cn("flex flex-col leading-none", compact && "gap-0.5")}>
        <span className="font-display text-[1.22rem] font-semibold tracking-[0.24em]">
          HALQA
        </span>
        {!compact ? (
          <span
            className={cn(
              "mt-1 font-arabic text-[0.88rem] text-terracotta",
              inverse && "text-saffron",
            )}
            dir="rtl"
          >
            حلقة
          </span>
        ) : null}
      </span>
    </a>
  );
}
