import { ArrivalPalaceScroll } from "@/components/ui/arrival-palace-scroll";
import { useLanguage } from "@/i18n/LanguageProvider";

interface AboutPageProps {
  onClose: () => void;
}

export function AboutPage({ onClose }: AboutPageProps) {
  const { t, rtl } = useLanguage();

  return (
    <div className="relative min-h-screen bg-[#141312]">
      <ArrivalPalaceScroll copy={t.about} rtl={rtl} onOpenMap={onClose} />
    </div>
  );
}
