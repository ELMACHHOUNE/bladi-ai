import { Link } from "@/components/Link";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/i18n/LanguageProvider";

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
  const { t, rtl } = useLanguage();

  return (
    <Link
      to={href}
      aria-label={t.nav.home}
      className={cn(
        "group flex min-h-12 items-center gap-3 text-foreground",
        inverse && "text-cream",
        className,
      )}
    >
      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-primary/15 bg-cream-deep shadow-[0_6px_18px_-12px_rgba(27,27,47,0.55)] transition-transform duration-300 group-hover:scale-[1.05]">
        <Logo variant="icon" className="size-full scale-[1.12]" loading="eager" />
      </span>
      <span className={cn("flex flex-col leading-none", compact && "gap-0.5")}>
        <span
          className={cn(
            "whitespace-nowrap text-[1.22rem] font-semibold",
            rtl ? "font-wordmark-arabic" : "font-display tracking-[0.1em]",
          )}
        >
          {t.about.brand}
        </span>
        {!compact && !rtl ? (
          <span
            className={cn(
              "mt-1 font-wordmark-arabic text-[0.88rem] text-emerald-ma",
              inverse && "text-saffron",
            )}
            dir="rtl"
          >
            بلادي
          </span>
        ) : null}
      </span>
    </Link>
  );
}
