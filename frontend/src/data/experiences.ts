import { getCityPhoto } from "@/data/cityPhotos";
import type { CityEntry } from "@/types";

export interface ExperienceCredit {
  label: string;
  url: string;
  license: string;
}

export interface ExperienceAsset {
  cityId: string;
  panorama: string;
  demo: boolean;
  credits: {
    panorama: ExperienceCredit;
  };
}

const DEMO_PANORAMA_CREDIT: ExperienceCredit = {
  label: "HALQA generated demo panorama from city artwork",
  url: "https://github.com/ELMACHHOUNE/bladi-ai",
  license: "Project demo asset",
};

/**
 * Cities that have a published 360° scene.
 *
 * The first published scene is an intentionally labelled demonstration
 * environment: its panorama is a generated demo asset rather than a
 * photograph of Rabat. Add a new entry here only when the panorama is
 * licensed and committed under `public/`.
 */
export const experienceManifest: Record<string, ExperienceAsset> = {
  rabat: {
    cityId: "rabat",
    panorama: "/360/rabat-360.jpg",
    demo: true,
    credits: {
      panorama: DEMO_PANORAMA_CREDIT,
    },
  },
};

export function getExperienceAsset(cityId: string | null | undefined): ExperienceAsset | null {
  if (!cityId) return null;
  return experienceManifest[cityId] ?? null;
}

export function hasExperience(cityId: string | null | undefined): boolean {
  return getExperienceAsset(cityId) !== null;
}

export function firstExperienceCity(cities: CityEntry[]): CityEntry | null {
  return cities.find((city) => hasExperience(city.id)) ?? null;
}

const COMMONS_PANORAMA_CREDITS: Record<string, ExperienceCredit> = {
  marrakech: {
    label: "High Atlas Mountains Taroudant Marrakesh",
    url: "https://commons.wikimedia.org/wiki/File:High_Atlas_Mountains_Taroudant_Marrakesh.jpg",
    license: "CC BY-SA 4.0",
  },
  fes: {
    label: "Fez my medina my city",
    url: "https://commons.wikimedia.org/wiki/File:Fez_my_medina_my_city.jpg",
    license: "CC BY-SA 4.0",
  },
  tanger: {
    label: "Tangier pano - Maged",
    url: "https://commons.wikimedia.org/wiki/File:Tangier pano - Maged.jpg",
    license: "CC BY 2.0",
  },
  casablanca: {
    label: "Panormic view of Martil beach",
    url: "https://commons.wikimedia.org/wiki/File:Panormic_view_of_Martil_Beach.jpg",
    license: "CC BY-SA 4.0",
  },
  meknes: {
    label: "Oulmes 03",
    url: "https://commons.wikimedia.org/wiki/File:Oulmes_03.JPG",
    license: "CC BY-SA 3.0",
  },
  ouarzazate: {
    label: "SE Panorama Ouirgane Village Dam Al Haouz",
    url: "https://commons.wikimedia.org/wiki/File:SE_Panorama_Ouirgane_Village_Dam_Al_Haouz_Oct25_A7CR_08493-95_PanoCf.jpg",
    license: "CC BY-SA 4.0",
  },
  oujda: {
    label: "Oujda 2014",
    url: "https://commons.wikimedia.org/wiki/File:Oujda_2014.jpg",
    license: "CC0",
  },
  laayoune: {
    label: "Sea salt evaporation farm near the town of Laayoun",
    url: "https://commons.wikimedia.org/wiki/File:Sea_salt_evaporation_farm_near_the_town_of_Laayoun_in_the_south_of_Morocco_(Image_2_of_3).jpg",
    license: "CC BY-SA 3.0",
  },
  errachidia: {
    label: "Erg Znaigui 2024-12",
    url: "https://commons.wikimedia.org/wiki/File:Erg_Znaigui_2024-12.jpg",
    license: "CC BY 4.0",
  },
  merzouga: {
    label: "Erg Chebbi pano",
    url: "https://commons.wikimedia.org/wiki/File:Erg_Chebbi_pano.jpg",
    license: "CC BY-SA 2.5",
  },
  beni_mellal: {
    label: "Beni Mellal city & its castle",
    url: "https://commons.wikimedia.org/wiki/File:Beni_Mellal_city_%26_its_castle.jpg",
    license: "CC BY-SA 4.0",
  },
  taza: {
    label: "South Panorama Taza Morocco Nov25",
    url: "https://commons.wikimedia.org/wiki/File:South_Panorama_Taza_Morocco_Nov25_A7CR_09655-62_PanoC.jpg",
    license: "CC BY-SA 4.0",
  },
};

/**
 * Resolve an experience for any catalog city. Published scenes use their
 * licensed panorama; cities with a Wikimedia Commons panorama use that
 * credit; the remaining cities get a labelled demo panorama generated
 * from their own artwork so the immersive picker can switch between all
 * 25 guides.
 */
export function resolveExperienceAsset(
  cityId: string | null | undefined,
): ExperienceAsset | null {
  if (!cityId) return null;
  const published = getExperienceAsset(cityId);
  if (published) return published;
  const commonsCredit = COMMONS_PANORAMA_CREDITS[cityId];
  if (commonsCredit) {
    const file = cityId.replace(/_/g, "-");
    return {
      cityId,
      panorama: `/panoramas/cities/${file}.jpg`,
      demo: false,
      credits: {
        panorama: commonsCredit,
      },
    };
  }
  if (!getCityPhoto(cityId)) return null;
  const file = cityId.replace(/_/g, "-");
  return {
    cityId,
    panorama: `/panoramas/cities/${file}.jpg`,
    demo: true,
    credits: {
      panorama: DEMO_PANORAMA_CREDIT,
    },
  };
}
