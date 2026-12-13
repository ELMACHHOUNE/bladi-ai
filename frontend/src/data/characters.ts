export interface CharacterAsset {
  id: string;
  label: string;
  svg: string;
  png: string;
  hasArtwork: boolean;
}

export const PORTRAIT_IDS = [
  "marrakech",
  "fes",
  "rabat",
  "tanger",
  "tetouan",
  "meknes",
  "ouarzazate",
  "casablanca"
] as const;

export type PortraitId = (typeof PORTRAIT_IDS)[number];

const portrait = (id: PortraitId, label: string): CharacterAsset => ({
  id,
  label,
  svg: `/characters/${id}.svg`,
  png: `/characters/${id}.png`,
  hasArtwork: true,
});

export const characterManifest: Record<PortraitId, CharacterAsset> = {
  marrakech: portrait("marrakech", "Youssef"),
  fes: portrait("fes", "Hamza"),
  rabat: portrait("rabat", "Omar"),
  tanger: portrait("tanger", "Anas"),
  tetouan: portrait("tetouan", "Nabil"),
  meknes: portrait("meknes", "Karim"),
  ouarzazate: portrait("ouarzazate", "Ouakrim"),
  casablanca: portrait("casablanca","El bir")
};

/**
 * The main guide artwork was not supplied with the project. Drop a transparent
 * 400x560 (or similar) `halqa-guide.svg` / `.png` into `public/characters/` and
 * set `hasArtwork: true`. Until then the UI uses a deliberate zellij emblem.
 */
/**
 * Halqa's main artwork. The supplied illustration is a full-body portrait on a
 * dark backdrop, so consumers crop it into an arch rather than keys it out.
 */
export const heroGuideArtwork = "/characters/moroccan-ai-guid.png";
export const heroGuideHeadArtwork = "/characters/head.png";
export const heroGuideHeadArtworkSvg = "/characters/head.svg";

export const mainGuide: CharacterAsset = {
  id: "halqa-guide",
  label: "Halqa",
  svg: "",
  png: heroGuideArtwork,
  hasArtwork: true,
};

export function getPortraitAsset(cityId: string): CharacterAsset | null {
  if (cityId in characterManifest) {
    return characterManifest[cityId as PortraitId];
  }
  return null;
}

export function hasPortraitArtwork(cityId: string) {
  return getPortraitAsset(cityId)?.hasArtwork === true;
}
