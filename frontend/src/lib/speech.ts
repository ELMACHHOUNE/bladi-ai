import type { Language } from "@/types";

/**
 * Web Speech works with BCP-47 locales, not HALQA's language ids.
 * Darija has no dedicated recognition locale in most browsers, so it falls
 * back to Moroccan Arabic (`ar-MA`). Browsers that do not ship that locale
 * usually degrade to a closely related Arabic model instead.
 */
export const speechLocale: Record<Language, string> = {
  en: "en-US",
  fr: "fr-FR",
  ar: "ar-MA",
  darija: "ar-MA",
};

export function hasArabicScript(value: string) {
  return /[\u0600-\u06FF]/.test(value);
}
