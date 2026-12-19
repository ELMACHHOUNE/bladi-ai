export interface CityPhotoAsset {
  id: string;
  webp: string;
  webpMedium: string;
  webpSmall: string;
  webpTiny: string;
  png: string;
  width: number;
  height: number;
}

const CITY_PHOTO_IDS = new Set([
  "marrakech",
  "fes",
  "rabat",
  "tanger",
  "tetouan",
  "casablanca",
  "agadir",
  "meknes",
  "chefchaouen",
  "essaouira",
  "ouarzazate",
  "oujda",
  "laayoune",
  "dakhla",
  "errachidia",
  "merzouga",
  "al_hoceima",
  "nador",
  "kenitra",
  "el_jadida",
  "safi",
  "beni_mellal",
  "ifrane",
  "taza",
  "tiznit",
]);

/**
 * City photos live in `public/cities/`. Most files match the catalog id, while
 * three use hyphenated names (`al-hoceima`, `el-jadida`, `beni-mellal`).
 */
export function getCityPhoto(cityId: string): CityPhotoAsset | null {
  if (!CITY_PHOTO_IDS.has(cityId)) return null;
  const file = cityId.replace(/_/g, "-");
  return {
    id: cityId,
    webp: `/cities/${file}.webp`,
    webpMedium: `/cities/${file}-768.webp`,
    webpSmall: `/cities/${file}-480.webp`,
    webpTiny: `/cities/${file}-320.webp`,
    png: `/cities/${file}.png`,
    width: 1024,
    height: 1536,
  };
}

export function cityPhotoSrcSet(asset: CityPhotoAsset) {
  return `${asset.webpTiny} 320w, ${asset.webpSmall} 480w, ${asset.webpMedium} 768w, ${asset.webp} 1024w`;
}
