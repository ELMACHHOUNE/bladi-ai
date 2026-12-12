import { useCallback } from "react";

import { ArrivalPalaceScroll } from "@/components/ui/arrival-palace-scroll";
import { useLanguage } from "@/i18n/LanguageProvider";

interface AboutPageProps {
  onClose: () => void;
}

function reveal(id: string) {
  if (id === "top") {
    window.scrollTo({ top: 0, behavior: "auto" });
    return;
  }
  let tries = 0;
  const tick = () => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (tries++ < 90) window.requestAnimationFrame(tick);
  };
  window.requestAnimationFrame(tick);
}

export function AboutPage({ onClose }: AboutPageProps) {
  const { t, rtl } = useLanguage();

  const openHome = useCallback(() => {
    onClose();
    reveal("top");
  }, [onClose]);

  const openCities = useCallback(() => {
    onClose();
    reveal("cities");
  }, [onClose]);

  return (
    <div className="relative min-h-screen bg-[#141312]">
      <ArrivalPalaceScroll
        copy={t.about}
        rtl={rtl}
        onOpenMap={onClose}
        onOpenHome={openHome}
        onOpenCities={openCities}
      />
    </div>
  );
}
