import { ArrowRight, ArrowUp } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Link } from "@/components/Link";
import { useLanguage } from "@/i18n/LanguageProvider";
import { href } from "@/seo/pages";

const ParticleAgent = lazy(() =>
  import("@/components/ui/particle-agent").then(({ ParticleAgent }) => ({ default: ParticleAgent })),
);

const label = "text-[11px] font-medium uppercase tracking-[0.3em] text-[#c9a468]";
const link = "mt-4 inline-block text-sm tracking-[0.02em] underline decoration-[#c9a468]/50 underline-offset-4 transition-colors hover:text-[#c9a468]";

function FooterArtwork() {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setReady(true);
      observer.disconnect();
    }, { rootMargin: "400px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="relative h-[420px] w-full sm:h-[500px] lg:h-[560px]">
      {ready && (
        <Suspense fallback={null}>
          <ParticleAgent state="idle" className="relative size-full" />
        </Suspense>
      )}
    </div>
  );
}

type ContactFooterProps = { page: "home" | "city" } | { page: "about"; onOpenMap: () => void };

export function ContactFooter(props: ContactFooterProps) {
  const { t, language } = useLanguage();
  const copy = t.about;
  const mapClass = "inline-flex items-center gap-2 rounded-full bg-saffron px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#141312] transition hover:bg-terracotta hover:text-white focus-visible:ring-2 focus-visible:ring-saffron";
  const mapLabel = (
    <>
      {copy.roomsCta}
      <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
    </>
  );

  return (
    <footer className="bg-[#141312] px-[6vw] text-center font-sans text-[#f3ebe0]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1fr_minmax(320px,1.15fr)_1fr]">
        <div className="min-w-0">
          <p className={label}>Contact</p>
          <p className="mt-5 text-balance font-display text-[clamp(40px,5.4vw,80px)] leading-[1.02] tracking-[-0.01em]">
            {copy.houseTitleBefore}<em>{copy.houseTitleItalic}</em>
          </p>
          <p className="mx-auto mt-6 max-w-[34rem] text-[clamp(16px,1.2vw,18px)] leading-[1.75] text-[#f3ebe0]/64">
            {copy.houseText}
          </p>
        </div>

        <div className="flex min-w-0 flex-col items-center">
          <FooterArtwork />
          <div className="mt-2 flex flex-col items-center gap-3 px-4 py-8">
            {props.page === "about" ? (
              <button type="button" onClick={props.onOpenMap} className={mapClass}>
                {mapLabel}
              </button>
            ) : (
              <Link to={props.page === "city" ? href(language) : "#top"} className={mapClass}>
                {mapLabel}
              </Link>
            )}
            <span aria-hidden className="h-px w-10 bg-[#c9a468]/60" />
            <p dir="ltr" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[0.62rem] tracking-[0.08em] text-white/55">
              <span>© 2026 {copy.brand}</span>
              <span aria-hidden className="text-[#c9a468]/70">·</span>
              <a href="https://elmachhoune.me" target="_blank" rel="noopener noreferrer" className="text-white/75 underline decoration-[#c9a468]/50 underline-offset-4 hover:text-[#f3ebe0]">
                elmachhoune.me
              </a>
            </p>
            <p className="max-w-sm text-[0.7rem] leading-relaxed text-white/55">{copy.disclaimer}</p>
          </div>
        </div>

        <div className="flex min-w-0 flex-col items-center justify-center gap-6 py-8">
          <div className="max-w-full">
            <p className={label}>Email</p>
            <a href="mailto:business.elmachhoune@gmail.com" dir="ltr" className={`${link} [overflow-wrap:anywhere]`}>
              business.elmachhoune@gmail.com
            </a>
          </div>
          <div>
            <p className={label}>WhatsApp</p>
            <a href={`https://wa.me/212649455082?text=Hi%20${encodeURIComponent(copy.brand)}%2C%20any%20recommendations%3F`} target="_blank" rel="noopener noreferrer" className={link} dir="ltr">
              +212 649-455082
            </a>
          </div>
        </div>
      </div>
      {props.page !== "about" && (
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3 border-t border-[#c9a468]/25 pt-5 pb-28 lg:pb-10">
          <LanguageSwitcher iconsOnly className="border-white/20 bg-white/5 [&_button]:size-11 [&_button[aria-pressed=true]]:bg-[#c9a468]" />
          <a href="#top" aria-label={t.footer.backToTop} title={t.footer.backToTop} className="grid size-11 place-items-center rounded-full border border-[#c9a468]/50 text-[#c9a468] transition-colors hover:bg-[#c9a468] hover:text-[#141312] focus-visible:ring-2 focus-visible:ring-saffron">
            <ArrowUp className="size-5" aria-hidden />
          </a>
        </div>
      )}
    </footer>
  );
}
