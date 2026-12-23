import { Compass } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { href } from "@/seo/pages";
import { Link } from "./Link";
import { Logo } from "./Logo";
import { ZellijMedallion, ZellijRosette } from "./ZellijPattern";
import "./BrandScreens.css";

function BrandSeal({ showIcon = true }: { showIcon?: boolean }) {
  return (
    <div className="brand-seal" aria-hidden="true">
      <ZellijMedallion />
      {showIcon ? (
        <span className="relative grid size-[48%] place-items-center">
          <Logo variant="icon" className="size-full" loading="eager" />
        </span>
      ) : null}
    </div>
  );
}

export function LoadingScreen({ label }: { label?: string }) {
  const { t } = useLanguage();
  return (
    <div role="status" className="brand-screen fixed inset-0 z-[80]">
      <ZellijRosette className="landing-zellige text-zellij" opacity={0.12} />
      <BrandSeal showIcon={false} />
      <span className="brand-wordmark mt-8">{t.about.brand}</span>
      <span className="mt-2 text-sm text-muted-foreground">{label ?? t.common.loading}</span>
    </div>
  );
}

export function NotFound() {
  const { t, language } = useLanguage();
  return (
    <main className="brand-screen relative min-h-dvh">
      <ZellijRosette className="landing-zellige text-zellij" opacity={0.14} />
      <Link to={href(language)} className="brand-wordmark relative mb-10">
        {t.about.brand}
      </Link>
      <div className="brand-code" dir="ltr" aria-hidden="true">
        <span className="text-primary">4</span>
        <BrandSeal />
        <span className="text-zellij">4</span>
      </div>
      <h1 className="mt-9 font-display text-4xl font-semibold sm:text-5xl">
        <span className="sr-only">404 · </span>
        {t.common.notFound}
      </h1>
      <p className="mt-4 max-w-sm leading-7 text-muted-foreground">{t.common.missingPage}</p>
      <Link
        to={href(language)}
        className="relative mt-7 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-colors hover:bg-zellij"
      >
        <Compass size={18} />
        {t.experience.returnHome}
      </Link>
    </main>
  );
}
