import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";

import { AllDestinations } from "@/components/AllDestinations";
import { FeaturedCities } from "@/components/FeaturedCities";
import { Footer } from "@/components/Footer";
import { GuideLauncher } from "@/components/GuideLauncher";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { LoadingScreen, NotFound } from "@/components/BrandScreens";
import { firstExperienceCity } from "@/data/experiences";
import { useAboutRoute } from "@/hooks/useAboutRoute";
import { useCatalog } from "@/hooks/useCatalog";
import { useExperienceRoute } from "@/hooks/useExperienceRoute";
import { useHealth } from "@/hooks/useHealth";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { CatalogEntry, CityEntry } from "@/types";

const ChatDrawer = lazy(() =>
  import("@/components/chat/ChatDrawer").then((module) => ({
    default: module.ChatDrawer,
  })),
);

const Experience = lazy(() =>
  import("@/components/experience/Experience").then((module) => ({
    default: module.Experience,
  })),
);

const AboutPage = lazy(() =>
  import("@/components/about/AboutPage").then((module) => ({
    default: module.AboutPage,
  })),
);

const CitySearch = lazy(() =>
  import("@/components/CitySearch").then((module) => ({
    default: module.CitySearch,
  })),
);

export default function App() {
  const { t, language } = useLanguage();
  const { catalog, loading, error, reload } = useCatalog();
  const health = useHealth();
  const {
    cityId: experienceCityId,
    open: openExperienceRoute,
    close: closeExperienceRoute,
  } = useExperienceRoute();
  const { about: aboutOpen, open: openAboutRoute, close: closeAboutRoute } = useAboutRoute();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoaded, setSearchLoaded] = useState(false);
  const [chatContextId, setChatContextId] = useState<string | null>(null);

  useEffect(() => {
    if (searchOpen) setSearchLoaded(true);
  }, [searchOpen]);

  const entry = useMemo<CatalogEntry | null>(() => {
    if (!chatContextId || !catalog) return null;
    if (chatContextId === "morocco") return catalog.contexts.morocco ?? null;
    return catalog.cities.find((city) => city.id === chatContextId) ?? null;
  }, [catalog, chatContextId]);

  const experienceEntry = useMemo<CityEntry | null>(() => {
    if (!experienceCityId || !catalog) return null;
    return catalog.cities.find((item) => item.id === experienceCityId) ?? null;
  }, [catalog, experienceCityId]);

  const experienceDemoCity = useMemo<CityEntry | null>(
    () => (catalog ? firstExperienceCity(catalog.cities) : null),
    [catalog],
  );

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

  const openExperience = useCallback(
    (cityId: string) => {
      setSearchOpen(false);
      setChatContextId(null);
      openExperienceRoute(cityId);
    },
    [openExperienceRoute],
  );

  const missing = !aboutOpen && !experienceCityId && !["/", "/index.html"].includes(window.location.pathname);
  useEffect(() => {
    const path = aboutOpen ? "/about" : experienceEntry ? `/experience/${experienceEntry.id}` : "/";
    const url = `https://iabladi.ma${path}`;
    const page = missing ? `404 · ${t.common.notFound}` : aboutOpen ? t.nav.about : experienceEntry?.names[language];
    const title = page ? `${page} — ${t.about.brand}` : t.nav.pageTitle;
    const description = aboutOpen ? t.about.noteText : t.hero.description;
    document.title = title;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", url);
    document.querySelector('meta[property="og:site_name"]')?.setAttribute("content", t.about.brand);
    document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach(
      (tag) => tag.setAttribute("content", title),
    );
    document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').forEach(
      (tag) => tag.setAttribute("content", description),
    );
  }, [aboutOpen, experienceEntry, language, missing, t]);

  if (missing) {
    return <NotFound />;
  }

  const guide = (
    <>
      {!experienceCityId && !searchOpen && (
        <GuideLauncher
          onOpenMorocco={() => openContext("morocco")}
          experienceCityId={experienceDemoCity?.id}
          onOpenExperience={aboutOpen ? undefined : openExperience}
        />
      )}
      {chatContextId && (
        <Suspense fallback={null}>
          <ChatDrawer
            key={chatContextId}
            contextId={chatContextId}
            entry={entry}
            health={health}
            onClose={() => setChatContextId(null)}
            onOpenExperience={openExperience}
          />
        </Suspense>
      )}
    </>
  );

  if (aboutOpen) {
    return (
      <Suspense fallback={<LoadingScreen />}>
        <AboutPage onClose={closeAboutRoute} />
        {guide}
      </Suspense>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-background">
      {loading && !catalog && !experienceCityId && <LoadingScreen />}
      <a
        href="#top"
        className="fixed start-4 top-4 z-[60] -translate-y-24 rounded-full bg-ink px-4 py-2 font-sans text-xs font-bold text-cream transition focus:translate-y-0"
      >
        {t.nav.skip}
      </a>

      <Header onSearch={() => setSearchOpen(true)} onOpenAbout={openAboutRoute} />

      <main>
        <Hero
          cities={catalog?.cities ?? []}
          loading={loading}
          error={error}
          onRetry={reload}
          onSelectCity={openContext}
          onOpenMorocco={() => openContext("morocco")}
          experienceCityId={experienceDemoCity?.id ?? null}
          onOpenExperience={openExperience}
        />

        <HowItWorks cities={catalog?.cities ?? []} onSelect={openContext} />

        <FeaturedCities
          cities={catalog?.cities ?? []}
          loading={loading}
          onSelect={openContext}
          experienceCityId={experienceDemoCity?.id ?? null}
          onOpenExperience={openExperience}
        />

        <AllDestinations
          cities={catalog?.cities ?? []}
          loading={loading}
          error={error}
          onRetry={reload}
          onSelect={openContext}
        />
      </main>

      <Footer
        onOpenMorocco={() => openContext("morocco")}
        onSearch={() => setSearchOpen(true)}
        onOpenAbout={openAboutRoute}
      />

      {guide}

      {searchLoaded ? (
        <Suspense fallback={null}>
          <CitySearch
            open={searchOpen}
            onOpenChange={setSearchOpen}
            catalog={catalog}
            onSelect={openContext}
          />
        </Suspense>
      ) : null}

      {experienceCityId ? (
        <Suspense fallback={<LoadingScreen label={t.experience.loading} />}>
          <Experience
            key={experienceCityId}
            cityId={experienceCityId}
            entry={experienceEntry}
            cities={catalog?.cities ?? []}
            catalogLoading={loading}
            health={health}
            onSelectCity={openExperience}
            onExit={closeExperienceRoute}
            onReturnToChat={(cityId) => {
              closeExperienceRoute();
              setChatContextId(cityId);
            }}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
