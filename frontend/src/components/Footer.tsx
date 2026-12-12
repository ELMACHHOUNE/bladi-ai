import { ArrowUp, ArrowUpRight, Compass, Search } from "lucide-react";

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
    <footer className="border-t border-border bg-ink-solid text-cream">
      <div className="container-page py-12 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.6fr)_minmax(0,0.9fr)]">
          <div>
            <a
              href="#top"
              aria-label={t.nav.home}
              className="inline-flex w-fit rounded-[1.4rem] bg-cream px-4 py-3 shadow-[0_24px_50px_-34px_rgba(0,0,0,0.9)] transition hover:bg-white"
            >
              <Logo className="h-16 w-auto sm:h-[4.5rem]" />
            </a>
            <p className="mt-4 max-w-md text-sm leading-7 text-cream/60">{t.footer.blurb}</p>
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenMorocco}
                className="inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 font-sans text-[0.68rem] font-bold text-ink-solid transition hover:bg-saffron"
              >
                <Compass className="size-3.5" />
                {t.footer.start}
              </button>
              <button
                type="button"
                onClick={onSearch}
                className="inline-flex items-center gap-2 rounded-full border border-cream/20 px-4 py-2 font-sans text-[0.68rem] font-bold text-cream transition hover:border-cream/50"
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
              <a href="#cities" className="text-sm text-cream/65 transition hover:text-cream">
                {t.footer.cities}
              </a>
              <button
                type="button"
                onClick={onOpenAbout}
                className="text-sm text-cream/65 transition hover:text-cream"
              >
                {t.nav.about}
              </button>
              <button
                type="button"
                onClick={onOpenMorocco}
                className="text-sm text-cream/65 transition hover:text-cream"
              >
                {t.footer.start}
              </button>
              <a
                href="#top"
                className="mt-1 inline-flex items-center gap-1.5 font-sans text-[0.6rem] font-bold uppercase tracking-[0.12em] text-cream/40 transition hover:text-cream"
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
            <p className="mt-4 font-display text-lg font-semibold leading-snug text-cream">
              {t.footer.disclosureTitle}
            </p>
            <p className="mt-2 text-xs leading-6 text-cream/55">{t.footer.disclosure}</p>
            <a
              href="https://www.unesco.org/en/list/"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 font-sans text-[0.6rem] font-bold uppercase tracking-[0.12em] text-saffron underline-offset-4 hover:underline"
            >
              {t.footer.sources}
              <ArrowUpRight className="size-3" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-5 border-t border-cream/10 pt-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-sans text-[0.55rem] font-bold uppercase tracking-[0.18em] text-cream/35">
                {t.footer.language}
              </span>
              <LanguageSwitcher
                className="footer-lang border-cream/15 bg-cream/5 text-cream hover:bg-cream/10"
                selectClassName="border-cream/15 bg-ink-solid text-cream [&>option]:text-ink-solid"
              />
              <span className="h-4 w-px bg-cream/10" />
              <span className="font-sans text-[0.55rem] font-bold uppercase tracking-[0.18em] text-cream/35">
                {t.footer.theme}
              </span>
              <ThemeToggle className="border-cream/15 bg-cream/5 text-cream hover:bg-cream/10" />
            </div>
            <p className="font-sans text-[0.58rem] text-cream/35">{t.footer.built}</p>
          </div>
          <div className="flex flex-col justify-between gap-2 font-sans text-[0.56rem] text-cream/30 sm:flex-row">
            <p>{t.footer.copyright}</p>
            <p>{t.footer.mapCredit}</p>
            <p>{t.footer.version}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
