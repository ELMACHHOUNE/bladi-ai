export interface CharacterAsset {
  id: string;
  label: string;
  svg: string;
  png: string;
  hasArtwork: boolean;
}

export const PORTRAIT_IDS = ["marrakech", "fes", "rabat", "tanger", "tetouan"] as const;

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
};

/**
 * The main guide artwork was not supplied with the project. Drop a transparent
 * 400x560 (or similar) `halqa-guide.svg` / `.png` into `public/characters/` and
 * set `hasArtwork: true`. Until then the UI uses a deliberate zellij emblem.
 */
export const mainGuide: CharacterAsset = {
  id: "halqa-guide",
  label: "Halqa",
  svg: "/characters/halqa-guide.svg",
  png: "/characters/halqa-guide.png",
  hasArtwork: false,
};

/** Full-body Halqa artwork used by the hero greeting card. */
export const heroGuideArtwork = "/characters/moroccan-ai-guid.png";

export function getPortraitAsset(cityId: string): CharacterAsset | null {
  if (cityId in characterManifest) {
    return characterManifest[cityId as PortraitId];
  }
  return null;
}

export function hasPortraitArtwork(cityId: string) {
  return getPortraitAsset(cityId)?.hasArtwork === true;
}
