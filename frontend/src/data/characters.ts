export interface CharacterAsset {
  id: string;
  label: string;
  svg: string | null;
  webp: string | null;
  webpMicro?: string | null;
  webpTiny: string | null;
  webpHalf: string | null;
  webpCard: string | null;
  webpSmall: string | null;
  png: string;
  hasArtwork: boolean;
}

/**
 * Destinations rendered as calibrated portrait markers on the map.
 * Must stay in sync with backend cities flagged `portrait: true`.
 */
export const PORTRAIT_IDS = [
  "marrakech",
  "fes",
  "rabat",
  "tanger",
  "tetouan",
] as const;

export type PortraitId = (typeof PORTRAIT_IDS)[number];

const character = (
  id: string,
  label: string,
  { file = id, svg = true }: { file?: string; svg?: boolean } = {},
): CharacterAsset => ({
  id,
  label,
  svg: svg ? `/characters/${file}.svg` : null,
  webp: `/characters/${file}.webp`,
  webpMicro: `/characters/${file}-96.webp`,
  webpTiny: `/characters/${file}-160.webp`,
  webpHalf: `/characters/${file}-320.webp`,
  webpCard: `/characters/${file}-640.webp`,
  webpSmall: `/characters/${file}-480.webp`,
  png: `/characters/${file}.png`,
  hasArtwork: true,
});

export type CharacterWidth = 96 | 160 | 320 | 480 | 640 | 1024;

export function characterSrcSet(
  asset: CharacterAsset,
  widths: readonly CharacterWidth[] = [160, 320, 480],
) {
  const sources: Record<CharacterWidth, string | null> = {
    96: asset.webpMicro ?? null,
    160: asset.webpTiny,
    320: asset.webpHalf,
    480: asset.webpSmall,
    640: asset.webpCard,
    1024: asset.webp,
  };
  return widths
    .map((width) => (sources[width] ? `${sources[width]} ${width}w` : null))
    .filter(Boolean)
    .join(", ");
}

/**
 * One artwork per destination in `public/characters/`, keyed by catalog id.
 * Some files use hyphens instead of underscores and a few have no SVG copy.
 */
export const characterManifest: Record<string, CharacterAsset> = {
  marrakech: character("marrakech", "Youssef"),
  fes: character("fes", "Hamza"),
  rabat: character("rabat", "Omar"),
  tanger: character("tanger", "Anas"),
  tetouan: character("tetouan", "Nabil"),
  casablanca: character("casablanca", "Mehdi", { svg: false }),
  agadir: character("agadir", "Rachid", { svg: false }),
  meknes: character("meknes", "Khalid", { svg: false }),
  chefchaouen: character("chefchaouen", "Yassine", { svg: false }),
  essaouira: character("essaouira", "Brahim"),
  ouarzazate: character("ouarzazate", "Hicham", { svg: false }),
  oujda: character("oujda", "Said"),
  laayoune: character("laayoune", "Moulay"),
  dakhla: character("dakhla", "Ismail"),
  errachidia: character("errachidia", "Driss"),
  merzouga: character("merzouga", "Aziz"),
  al_hoceima: character("al_hoceima", "Karim", { file: "al-hoceima", svg: false }),
  nador: character("nador", "Ilyas"),
  kenitra: character("kenitra", "Adil"),
  el_jadida: character("el_jadida", "Hamid", { file: "el-jadida" }),
  safi: character("safi", "Tarik"),
  beni_mellal: character("beni_mellal", "Noureddine", { file: "beni-mellal" }),
  ifrane: character("ifrane", "Ayoub"),
  taza: character("taza", "Younes"),
  tiznit: character("tiznit", "Hassan"),
};

/**
 * The main guide artwork was not supplied with the project. Drop a transparent
 * 400x560 (or similar) `bladi-guide.svg` / `.png` into `public/characters/` and
 * set `hasArtwork: true`. Until then the UI uses a deliberate zellij emblem.
 */
/**
 * Bladi's main artwork. The supplied illustration is a full-body portrait on a
 * dark backdrop, so consumers crop it into an arch rather than keys it out.
 */
export const heroGuideArtwork = "/characters/moroccan-ai-guid.webp";
export const heroGuideArtworkPng = "/characters/moroccan-ai-guid.png";
export const heroGuideHeadArtwork = "/characters/head.webp";
export const heroGuideHeadArtworkTiny = "/characters/head-96.webp";
export const heroGuideHeadArtworkSmall = "/characters/head-192.webp";
export const heroGuideHeadArtworkPng = "/characters/head.png";
export const heroGuideHeadArtworkSvg = "/characters/head.svg";

export const mainGuide: CharacterAsset = {
  id: "bladi-guide",
  label: "IA BLADI",
  svg: null,
  webp: heroGuideArtwork,
  webpTiny: heroGuideArtwork,
  webpHalf: heroGuideArtwork,
  webpCard: heroGuideArtwork,
  webpSmall: heroGuideArtwork,
  png: heroGuideArtworkPng,
  hasArtwork: true,
};

export const mainGuideHead: CharacterAsset = {
  id: "bladi-guide-head",
  label: "IA BLADI",
  svg: heroGuideHeadArtworkSvg,
  webp: heroGuideHeadArtwork,
  webpTiny: heroGuideHeadArtworkTiny,
  webpHalf: heroGuideHeadArtworkSmall,
  webpCard: heroGuideHeadArtwork,
  webpSmall: "/characters/head-480.webp",
  png: heroGuideHeadArtworkPng,
  hasArtwork: true,
};

export function getPortraitAsset(cityId: string): CharacterAsset | null {
  return characterManifest[cityId] ?? null;
}

export function hasPortraitArtwork(cityId: string) {
  return getPortraitAsset(cityId)?.hasArtwork === true;
}
