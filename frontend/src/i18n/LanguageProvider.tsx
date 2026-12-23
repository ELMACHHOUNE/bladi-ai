import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { isRtl, strings } from "@/i18n/strings";
import { notifyLocationChange } from "@/lib/navigation";
import type { Language } from "@/types";
import { route, href } from "@/seo/pages";

const LANGUAGE_KEY = "bladi.language";
const LANGUAGES: Language[] = ["en", "fr", "ar", "darija"];

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (typeof strings)[Language];
  rtl: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function isLanguage(value: string | null): value is Language {
  return value !== null && LANGUAGES.includes(value as Language);
}

function readLanguage(): Language {
  if (typeof window === "undefined") return "en";
  if (location.pathname !== "/" || document.referrer.startsWith(location.origin + "/"))
    return route(location.pathname).language;
  try {
    const stored = window.localStorage.getItem(LANGUAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    /* storage can be unavailable */
  }
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readLanguage);

  const setLanguage = useCallback((next: Language) => {
    const { slug, language: current } = route(location.pathname);
    if (next !== current) {
      const url = href(next, slug) + location.search + location.hash;
      // Overlay close uses history.back(); keep that entry adjacent to its caller.
      if (slug === "about" || slug.startsWith("experience/"))
        history.replaceState(history.state, "", url);
      else history.pushState(history.state, "", url);
      notifyLocationChange();
    }
    setLanguageState(next);
  }, []);

  useEffect(() => {
    function sync() {
      setLanguageState(route(location.pathname).language);
    }
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (location.pathname === "/" && language !== "en") {
      history.replaceState(history.state, "", href(language) + location.search + location.hash);
      notifyLocationChange();
    }
    root.lang = language === "darija" ? "ary" : language;
    root.dir = isRtl(language) ? "rtl" : "ltr";
    root.dataset.language = language;
    try {
      window.localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      /* storage can be unavailable */
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: strings[language],
      rtl: isRtl(language),
    }),
    [language, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
