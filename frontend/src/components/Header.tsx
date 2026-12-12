import { Search } from "lucide-react";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/Wordmark";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

interface HeaderProps {
  onSearch: () => void;
  onOpenAbout: () => void;
  className?: string;
}

export function Header({ onSearch, onOpenAbout, className }: HeaderProps) {
  const { t } = useLanguage();

  return (
    <header
      className={cn(
        "fixed inset-x-3 top-3 z-40 mx-auto max-w-[1440px] rounded-full border border-border bg-background/95 shadow-[0_8px_30px_-24px_rgba(27,27,47,0.65)] backdrop-blur-md sm:inset-x-5 lg:inset-x-8",
        className,
      )}
    >
      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:h-[3.75rem] sm:px-4 lg:px-5">
        <Wordmark className="shrink-0" />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          <a
            href="#how-it-works"
            className="rounded-full px-3 py-2 font-sans text-xs font-semibold text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground"
          >
            {t.nav.how}
          </a>
          <a
            href="#cities"
            className="rounded-full px-3 py-2 font-sans text-xs font-semibold text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground"
          >
            {t.nav.cities}
          </a>
          <button
            type="button"
            onClick={onOpenAbout}
            className="rounded-full px-3 py-2 font-sans text-xs font-semibold text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground"
          >
            {t.nav.about}
          </button>
        </nav>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={onSearch}
            className="hidden h-9 gap-2 rounded-full px-3 sm:inline-flex sm:px-4"
            aria-label={t.nav.find}
          >
            <Search className="size-4" />
            <span className="hidden lg:inline">{t.nav.find}</span>
            <kbd className="ml-1 hidden rounded-md border border-border bg-background px-1.5 py-0.5 font-sans text-[0.58rem] font-semibold text-muted-foreground xl:inline">
              {t.search.shortcut}
            </kbd>
          </Button>
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
