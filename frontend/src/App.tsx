import { lazy, Suspense, useEffect, useMemo, useState } from "react";

import { AllDestinations } from "@/components/AllDestinations";
import { CitySearch } from "@/components/CitySearch";
import { FeaturedCities } from "@/components/FeaturedCities";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { useCatalog } from "@/hooks/useCatalog";
import { useHealth } from "@/hooks/useHealth";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { CatalogEntry } from "@/types";

const ChatDrawer = lazy(() =>
  import("@/components/chat/ChatDrawer").then((module) => ({
    default: module.ChatDrawer,
  })),
);

export default function App() {
  const { t } = useLanguage();
  const { catalog, loading, error, reload } = useCatalog();
  const health = useHealth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [chatContextId, setChatContextId] = useState<string | null>(null);

  const entry = useMemo<CatalogEntry | null>(() => {
    if (!chatContextId || !catalog) return null;
    if (chatContextId === "morocco") return catalog.contexts.morocco ?? null;
    return catalog.cities.find((city) => city.id === chatContextId) ?? null;
  }, [catalog, chatContextId]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((current) => !current);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function openContext(contextId: string) {
    setSearchOpen(false);
    setChatContextId(contextId);
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-background">
      <a
        href="#top"
        className="fixed start-4 top-4 z-[60] -translate-y-24 rounded-full bg-ink px-4 py-2 font-sans text-xs font-bold text-cream transition focus:translate-y-0"
      >
        {t.nav.skip}
      </a>

      <Header onSearch={() => setSearchOpen(true)} />

      <main>
        <Hero
          cities={catalog?.cities ?? []}
          loading={loading}
          error={error}
          onRetry={reload}
          onSelectCity={openContext}
          onSearch={() => setSearchOpen(true)}
          onOpenMorocco={() => openContext("morocco")}
        />

        <HowItWorks onOpenMorocco={() => openContext("morocco")} />

        <FeaturedCities
          cities={catalog?.cities ?? []}
          loading={loading}
          onSelect={openContext}
        />

        <AllDestinations
          cities={catalog?.cities ?? []}
          loading={loading}
          error={error}
          onRetry={reload}
          onSelect={openContext}
        />
      </main>

      <Footer onOpenMorocco={() => openContext("morocco")} onSearch={() => setSearchOpen(true)} />

      <CitySearch
        open={searchOpen}
        onOpenChange={setSearchOpen}
        catalog={catalog}
        onSelect={openContext}
      />

      {chatContextId ? (
        <Suspense fallback={null}>
          <ChatDrawer
            key={chatContextId}
            contextId={chatContextId}
            entry={entry}
            health={health}
            onClose={() => setChatContextId(null)}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
