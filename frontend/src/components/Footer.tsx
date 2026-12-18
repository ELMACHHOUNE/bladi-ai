import { ArrowUp, Compass, Search } from "lucide-react";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ZellijRosette, ZellijStar } from "@/components/ZellijPattern";
import { useLanguage } from "@/i18n/LanguageProvider";

interface FooterProps {
  onOpenMorocco: () => void;
  onSearch: () => void;
  onOpenAbout: () => void;
}

export function Footer({ onOpenMorocco, onSearch, onOpenAbout }: FooterProps) {
  const { t } = useLanguage();

  return (
    <footer className="footer-canvas relative overflow-hidden border-t border-border text-foreground">
      <ZellijRosette className="landing-zellige text-zellij" tile={108} opacity={0.13} />

      <div className="container-page relative">
        <div className="flex flex-col items-center pt-14 text-center sm:pt-16">
          <p className="max-w-xl text-sm leading-7 text-muted-foreground">{t.footer.blurb}</p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenMorocco}
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 font-sans text-[0.72rem] font-bold text-background shadow-[0_18px_40px_-24px_rgba(0,0,0,0.55)] transition hover:-translate-y-0.5 hover:bg-saffron hover:text-foreground"
            >
              <Compass className="size-4" />
              {t.footer.start}
            </button>
            <button
              type="button"
              onClick={onSearch}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-6 py-3 font-sans text-[0.72rem] font-bold text-foreground backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-foreground/40"
            >
              <Search className="size-4" />
              {t.nav.find}
            </button>
            <a
              href="#top"
              aria-label={t.footer.backToTop}
              title={t.footer.backToTop}
              className="grid size-11 place-items-center rounded-full border border-border bg-background/70 text-foreground/70 backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-foreground/40 hover:text-foreground"
            >
              <ArrowUp className="size-4" />
            </a>
          </div>

          <nav
            aria-label={t.footer.explore}
            className="mt-9 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-sans text-[0.8rem] font-semibold"
          >
            <a href="#cities" className="footer-link">
              {t.footer.cities}
            </a>
            <span aria-hidden="true" className="size-1 rounded-full bg-terracotta/50" />
            <button type="button" onClick={onOpenAbout} className="footer-link">
              {t.nav.about}
            </button>
            <span aria-hidden="true" className="size-1 rounded-full bg-terracotta/50" />
            <button type="button" onClick={onOpenMorocco} className="footer-link">
              {t.footer.start}
            </button>
          </nav>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
            <div className="flex items-center gap-2.5">
              <span className="font-sans text-[0.55rem] font-bold uppercase tracking-[0.18em] text-foreground/35">
                {t.footer.language}
              </span>
              <LanguageSwitcher
                className="footer-lang border-border bg-background/70 text-foreground backdrop-blur-sm"
                selectClassName="border-border bg-background text-foreground [&>option]:text-foreground"
              />
            </div>
            <span aria-hidden="true" className="hidden h-5 w-px bg-border sm:block" />
            <div className="flex items-center gap-2.5">
              <span className="font-sans text-[0.55rem] font-bold uppercase tracking-[0.18em] text-foreground/35">
                {t.footer.theme}
              </span>
              <ThemeToggle className="border-border bg-background/70 text-foreground backdrop-blur-sm hover:bg-card" />
            </div>
          </div>

          <div className="mx-auto mt-9 flex max-w-4xl flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center font-sans text-[0.68rem] leading-relaxed text-muted-foreground">
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-saffron/30 bg-saffron/10 px-2.5 py-1 text-[0.55rem] font-bold uppercase tracking-[0.18em] text-saffron">
              <ZellijStar className="size-2.5" />
              {t.footer.trust}
            </span>
            <p className="max-w-3xl">
              <span className="font-display text-sm font-semibold text-foreground">
                {t.footer.disclosureTitle}
              </span>
              <span aria-hidden="true" className="mx-2 text-terracotta/50">
                ·
              </span>
              {t.footer.disclosure}
            </p>
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-2.5 font-sans text-[0.56rem] uppercase tracking-[0.14em] text-foreground/35">
            <div className="flex flex-col items-center justify-center gap-1.5 sm:flex-row sm:gap-3">
              <p>{t.footer.copyright}</p>
              <span
                aria-hidden="true"
                className="hidden size-1 rounded-full bg-foreground/20 sm:block"
              />
              <p>{t.footer.version}</p>
            </div>
            <p
              dir="ltr"
              className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[0.58rem] text-foreground/55"
            >
              <span>© 2026 Elmachhoune</span>
              <span aria-hidden="true" className="text-terracotta/50">
                ·
              </span>
              <a
                href="https://www.elmachhoune.me"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold tracking-[0.1em] text-foreground/75 underline decoration-saffron/60 underline-offset-4 transition-colors hover:text-terracotta"
              >
                www.elmachhoune.me
              </a>
            </p>
          </div>

          <div aria-hidden="true" className="mt-10 flex w-full items-center gap-3 text-saffron/80">
            <span className="footer-rule h-px flex-1" />
            <ZellijStar className="size-3 shrink-0" />
            <span className="footer-rule h-px flex-1" />
          </div>
        </div>

        <div className="relative flex justify-center pb-24 pt-6 sm:pb-12">
          <div
            aria-hidden="true"
            className="footer-glow pointer-events-none absolute bottom-0 left-1/2 h-48 w-[min(96vw,52rem)] -translate-x-1/2 translate-y-1/4 rounded-[100%] blur-2xl sm:h-64 sm:w-[min(90vw,68rem)]"
          />
          <a
            href="#top"
            aria-label={t.nav.home}
            className="group relative inline-flex items-end justify-center transition-transform duration-500 hover:-translate-y-1"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-4 bottom-2 top-6 rounded-full border border-saffron/25 opacity-0 transition duration-500 group-hover:opacity-100"
            />
            <Logo className="h-auto w-[min(94vw,24rem)] drop-shadow-[0_22px_40px_rgba(0,0,0,0.14)] sm:w-[min(86vw,36rem)] lg:w-[min(64vw,56rem)]" />
          </a>
        </div>
      </div>
    </footer>
  );
}
