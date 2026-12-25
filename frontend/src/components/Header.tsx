import { Info, MapPin, Menu, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/Wordmark";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

interface HeaderProps {
  homeHref?: string;
  onSearch: () => void;
  onOpenAbout: () => void;
  className?: string;
}

function MobileNavigation({
  citiesHref,
  onOpenAbout,
}: Pick<HeaderProps, "onOpenAbout"> & { citiesHref: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 40rem)");
    const close = () => setOpen(false);
    const dismiss = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        trigger.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  function collapse() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  const row =
    "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-foreground transition hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div
      ref={root}
      className="sm:hidden"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") collapse();
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={open ? t.common.close : t.nav.menu}
        className="grid size-11 place-items-center rounded-full bg-foreground text-background transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
      </button>
      {open && (
        <nav
          id={id}
          aria-label={t.nav.menu}
          className="absolute end-0 top-[calc(100%+0.5rem)] z-10 max-h-[calc(100dvh-6rem)] w-[min(18rem,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain rounded-lg border border-border bg-card p-2 text-foreground shadow-[0_18px_40px_-20px_rgba(27,27,47,0.45)]"
        >
          <a href={citiesHref} onClick={collapse} className={row}>
            <MapPin className="size-4 text-terracotta" aria-hidden />
            {t.nav.cities}
          </a>
          <button
            type="button"
            className={row}
            onClick={() => {
              collapse();
              onOpenAbout();
            }}
          >
            <Info className="size-4 text-terracotta" aria-hidden />
            {t.nav.about}
          </button>
          <div className="mt-1 border-t border-border px-1 pt-2">
            <p className="px-2 pb-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {t.language.label}
            </p>
            <LanguageSwitcher
              iconsOnly
              className="w-full justify-between border-0 bg-transparent p-0 [&_button]:size-11"
            />
          </div>
        </nav>
      )}
    </div>
  );
}

export function Header({ onSearch, onOpenAbout, className, homeHref }: HeaderProps) {
  const { t } = useLanguage();
  const citiesHref = homeHref ? `${homeHref}#cities` : "#cities";

  return (
    <header
      className={cn(
        "fixed left-[74px] right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-40 mx-auto max-w-[1248px] rounded-full border border-border bg-background shadow-[0_8px_30px_-24px_rgba(27,27,47,0.65)] sm:inset-x-24 lg:inset-x-32",
        className,
      )}
    >
      <div className="flex h-14 items-center justify-between gap-1 px-2 sm:h-[3.75rem] sm:px-4 lg:px-5">
        <Wordmark href={homeHref} className="shrink-0 max-[900px]:[&>span:last-child]:hidden" />

        <nav aria-label="Primary" className="hidden items-center gap-1 sm:flex">
          <a
            href={citiesHref}
            className="flex min-h-11 items-center rounded-full px-2 font-sans text-sm font-semibold text-foreground transition-colors hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:px-3"
          >
            {t.nav.cities}
          </a>
          <button
            type="button"
            onClick={onOpenAbout}
            className="min-h-11 whitespace-nowrap rounded-full px-2 font-sans text-sm font-semibold text-foreground transition-colors hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:px-3"
          >
            {t.nav.about}
          </button>
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={onSearch}
            className="size-11 gap-2 rounded-full p-0 lg:w-auto lg:px-4"
            aria-label={t.nav.find}
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+k Meta+k"
            title={t.nav.find}
          >
            <Search className="size-4" aria-hidden />
            <span className="hidden lg:inline">{t.nav.find}</span>
            <kbd className="ms-1 hidden rounded-md border border-border bg-background px-1.5 py-0.5 font-sans text-[0.58rem] font-semibold text-muted-foreground xl:inline">
              {t.search.shortcut}
            </kbd>
          </Button>
          <div className="hidden sm:block">
            <LanguageSwitcher iconsOnly className="lg:[&_button]:size-9" />
          </div>
          <ThemeToggle className="size-11 sm:size-12" />
          <MobileNavigation citiesHref={citiesHref} onOpenAbout={onOpenAbout} />
        </div>
      </div>
    </header>
  );
}
