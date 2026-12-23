import { Search } from "lucide-react";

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

export function Header({ onSearch, onOpenAbout, className, homeHref }: HeaderProps) {
  const { t } = useLanguage();

  return (
    <header
      className={cn(
        "fixed left-3 right-5 top-3 z-40 mx-auto max-w-[1248px] rounded-full border border-border bg-background/95 shadow-[0_8px_30px_-24px_rgba(27,27,47,0.65)] backdrop-blur-md sm:inset-x-24 lg:inset-x-32",
        className,
      )}
    >
      <div className="flex h-14 items-center justify-between gap-1 pl-2 pr-[52px] sm:h-[3.75rem] sm:px-4 lg:px-5">
        <Wordmark href={homeHref} className="shrink-0 max-md:[&>span:last-child]:hidden" />

        <nav aria-label="Primary" className="flex items-center gap-1">
          <a
            href="#cities"
            className="hidden rounded-full px-2 py-2 font-sans text-xs font-semibold text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground md:block lg:px-3"
          >
            {t.nav.cities}
          </a>
          <button
            type="button"
            onClick={onOpenAbout}
            className="min-h-11 whitespace-nowrap rounded-full px-1.5 py-2 font-sans text-xs font-semibold text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground sm:px-2 md:min-h-0 lg:px-3"
          >
            {t.nav.about}
          </button>
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1.5">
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
          <LanguageSwitcher selectClassName="h-11 gap-1 px-2" />
          <ThemeToggle className="size-11 sm:size-12" />
        </div>
      </div>
    </header>
  );
}
