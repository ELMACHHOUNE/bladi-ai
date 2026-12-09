import type { CityEntry } from "@/types";

export const CITY_ALIASES: Record<string, string[]> = {
  tanger: ["tangier", "tanja"],
  fes: ["fez", "fas"],
  marrakech: ["marrakesh", "marrakch"],
  tetouan: ["tetwan", "tétouan"],
  meknes: ["meknès", "meknes"],
  chefchaouen: ["chaouen", "chefchaoun"],
  laayoune: ["laayoune", "laâyoune", "el aaiun"],
  el_jadida: ["mazagan", "el jadida"],
  al_hoceima: ["al hoceima", "alhoceima"],
  beni_mellal: ["beni mellal"],
  ouarzazate: ["ouarzazat"],
  essaouira: ["mogador"],
};

export function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .trim();
}

export function citySearchText(city: CityEntry) {
  const names = Object.values(city.names).join(" ");
  const personas = Object.values(city.persona.name).join(" ");
  const aliases = (CITY_ALIASES[city.id] ?? []).join(" ");
  return normalizeSearch(`${names} ${personas} ${city.region} ${aliases}`);
}

export function cityMatches(city: CityEntry, query: string) {
  const normalized = normalizeSearch(query);
  if (!normalized) return true;
  return citySearchText(city).includes(normalized);
}
