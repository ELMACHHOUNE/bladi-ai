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
  model: string;
  demo: boolean;
  credits: {
    panorama: ExperienceCredit;
    model: ExperienceCredit;
  };
}

/**
 * Cities that have a published 360° scene and a rigged guide model.
 *
 * The first published scene is an intentionally labelled demonstration
 * environment: it reuses a CC0 stone-alley panorama rather than pretending to
 * be a photograph of Rabat. Add a new entry here only when the panorama and
 * model are both licensed and committed under `public/`.
 */
export const experienceManifest: Record<string, ExperienceAsset> = {
  rabat: {
    cityId: "rabat",
    panorama: "/panoramas/rabat/stone_alley_demo.jpg",
    model: "/models/guides/animated_human.glb",
    demo: true,
    credits: {
      panorama: {
        label: "Stone Alley 02 — Poly Haven",
        url: "https://polyhaven.com/a/stone_alley_02",
        license: "CC0 1.0",
      },
      model: {
        label: "Animated Human — Quaternius",
        url: "https://quaternius.com/packs/animatedman.html",
        license: "CC0 1.0",
      },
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

const DEMO_MODEL_CREDIT: ExperienceCredit = {
  label: "Animated Human — Quaternius",
  url: "https://quaternius.com/packs/animatedman.html",
  license: "CC0 1.0",
};

const DEMO_PANORAMA_CREDIT: ExperienceCredit = {
  label: "HALQA generated demo panorama from city artwork",
  url: "https://github.com/ELMACHHOUNE/bladi-ai",
  license: "Project demo asset",
};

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
    url: "https://commons.wikimedia.org/wiki/File:Tangier_pano_-_Maged.jpg",
    license: "CC BY 2.0",
  },
  casablanca: {
    label: "Panormic view of Martil beach",
    url: "https://commons.wikimedia.org/wiki/File:Panormic_view_of_Martil_beach.jpg",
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
      model: "/models/guides/animated_human.glb",
      demo: false,
      credits: {
        panorama: commonsCredit,
        model: DEMO_MODEL_CREDIT,
      },
    };
  }
  if (!getCityPhoto(cityId)) return null;
  const file = cityId.replace(/_/g, "-");
  return {
    cityId,
    panorama: `/panoramas/cities/${file}.jpg`,
    model: "/models/guides/animated_human.glb",
    demo: true,
    credits: {
      panorama: DEMO_PANORAMA_CREDIT,
      model: DEMO_MODEL_CREDIT,
    },
  };
}
