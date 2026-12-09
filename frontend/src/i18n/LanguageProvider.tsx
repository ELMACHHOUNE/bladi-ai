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
import type { Language } from "@/types";

const LANGUAGE_KEY = "halqa.language";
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
  try {
    const stored = window.localStorage.getItem(LANGUAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    /* storage can be unavailable */
  }
  const browser = window.navigator.language.toLowerCase();
  if (browser.startsWith("ar")) return "ar";
  if (browser.startsWith("fr")) return "fr";
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readLanguage);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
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
