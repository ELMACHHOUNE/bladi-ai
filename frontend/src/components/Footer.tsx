import { ArrowUp, Compass, Search } from "lucide-react";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ZellijStar } from "@/components/ZellijPattern";
import { useLanguage } from "@/i18n/LanguageProvider";

interface FooterProps {
  onOpenMorocco: () => void;
  onSearch: () => void;
  onOpenAbout: () => void;
}

export function Footer({ onOpenMorocco, onSearch, onOpenAbout }: FooterProps) {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-border bg-muted text-foreground">
      <div className="container-page py-12 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.6fr)_minmax(0,0.9fr)]">
          <div>
            <a
              href="#top"
              aria-label={t.nav.home}
              className="inline-flex w-fit rounded-[1.4rem] bg-background px-4 py-3 shadow-[0_24px_50px_-34px_rgba(0,0,0,0.3)] transition hover:bg-card"
            >
              <Logo className="h-16 w-auto sm:h-[4.5rem]" />
            </a>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">{t.footer.blurb}</p>
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenMorocco}
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 font-sans text-[0.68rem] font-bold text-background transition hover:bg-saffron hover:text-foreground"
              >
                <Compass className="size-3.5" />
                {t.footer.start}
              </button>
              <button
                type="button"
                onClick={onSearch}
                className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 font-sans text-[0.68rem] font-bold text-foreground transition hover:border-foreground/50"
              >
                <Search className="size-3.5" />
                {t.nav.find}
              </button>
            </div>
          </div>

          <div>
            <h2 className="font-sans text-[0.58rem] font-bold uppercase tracking-[0.2em] text-saffron">
              {t.footer.explore}
            </h2>
            <nav className="mt-4 flex flex-col items-start gap-2.5" aria-label={t.footer.explore}>
              <a href="#cities" className="text-sm text-muted-foreground transition hover:text-foreground">
                {t.footer.cities}
              </a>
              <button
                type="button"
                onClick={onOpenAbout}
                className="text-sm text-muted-foreground transition hover:text-foreground"
              >
                {t.nav.about}
              </button>
              <button
                type="button"
                onClick={onOpenMorocco}
                className="text-sm text-muted-foreground transition hover:text-foreground"
              >
                {t.footer.start}
              </button>
              <a
                href="#top"
                className="mt-1 inline-flex items-center gap-1.5 font-sans text-[0.6rem] font-bold uppercase tracking-[0.12em] text-foreground/40 transition hover:text-foreground"
              >
                <ArrowUp className="size-3" />
                {t.footer.backToTop}
              </a>
            </nav>
          </div>

          <div>
            <h2 className="flex items-center gap-1.5 font-sans text-[0.58rem] font-bold uppercase tracking-[0.2em] text-saffron">
              <ZellijStar className="size-2.5" />
              {t.footer.trust}
            </h2>
            <p className="mt-4 font-display text-lg font-semibold leading-snug text-foreground">
              {t.footer.disclosureTitle}
            </p>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">{t.footer.disclosure}</p>
            <p className="mt-2 text-xs leading-6 text-foreground/45">{t.footer.sourceNote}</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-5 border-t border-border pt-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-sans text-[0.55rem] font-bold uppercase tracking-[0.18em] text-foreground/35">
                {t.footer.language}
              </span>
              <LanguageSwitcher
                className="footer-lang border-border bg-background text-foreground hover:bg-card"
                selectClassName="border-border bg-muted text-foreground [&>option]:text-foreground"
              />
              <span className="h-4 w-px bg-border" />
              <span className="font-sans text-[0.55rem] font-bold uppercase tracking-[0.18em] text-foreground/35">
                {t.footer.theme}
              </span>
              <ThemeToggle className="border-border bg-background text-foreground hover:bg-card" />
            </div>
            <p className="font-sans text-[0.58rem] text-muted-foreground">{t.footer.built}</p>
          </div>
          <div className="flex flex-col justify-between gap-2 font-sans text-[0.56rem] text-foreground/30 sm:flex-row">
            <p>{t.footer.copyright}</p>
            <p>{t.footer.mapCredit}</p>
            <p>{t.footer.version}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
