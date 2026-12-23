import { strings, isRtl } from "@/i18n/strings";
import type { Language } from "@/types";

type Localized = Record<Language, string>;
declare const __GUIDES__: { id: string; names: Localized; tagline: Localized }[];
// Editorial additions keyed by API ID, never an independent route list.
const landmarks: Record<string, [string, string, string, string]> = {
  marrakech: ["Jemaa el-Fna", "Jemaa el-Fna", "ساحة جامع الفنا", "Jame3 Lfna"],
  rabat: ["Hassan Tower", "la tour Hassan", "صومعة حسان", "Som3at Hassan"],
  fes: ["Bab Bou Jeloud", "Bab Boujloud", "باب بوجلود", "Bab Boujloud"],
  tanger: ["Cape Spartel", "le cap Spartel", "رأس سبارطيل", "Ras Spartel"],
  tetouan: [
    "the medina of Tetouan",
    "la médina de Tétouan",
    "مدينة تطوان العتيقة",
    "lmdina l9dima",
  ],
  casablanca: [
    "Hassan II Mosque",
    "la mosquée Hassan II",
    "مسجد الحسن الثاني",
    "Jame3 Hassan Tani",
  ],
  agadir: ["Agadir Oufella", "Agadir Oufella", "قصبة أكادير أوفلا", "Agadir Oufella"],
  meknes: ["Bab Mansour", "Bab Mansour", "باب المنصور", "Bab Mansour"],
  chefchaouen: ["the kasbah", "la kasbah", "القصبة", "l9sba"],
  essaouira: ["the fishing port", "le port de pêche", "ميناء الصيد", "lmersa"],
  ouarzazate: ["Taourirt Kasbah", "la kasbah de Taourirt", "قصبة تاوريرت", "9sbat Taourirt"],
  oujda: [
    "Bab Sidi Abdelwahab",
    "Bab Sidi Abdelwahab",
    "باب سيدي عبد الوهاب",
    "Bab Sidi Abdelwahab",
  ],
  laayoune: ["Place du Méchouar", "la place du Méchouar", "ساحة المشور", "Sa7at Lmechouar"],
  dakhla: ["Dakhla Lagoon", "la lagune de Dakhla", "خليج الداخلة", "Khlij Dakhla"],
  errachidia: ["the Ziz Valley", "la vallée du Ziz", "وادي زيز", "Oued Ziz"],
  merzouga: [
    "the dunes of Erg Chebbi",
    "les dunes de l’erg Chebbi",
    "كثبان عرق الشبي",
    "3erg Chebbi",
  ],
  al_hoceima: ["Quemado Beach", "la plage Quemado", "شاطئ كيمادو", "Plage Kimado"],
  nador: ["Marchica Lagoon", "la lagune de Marchica", "بحيرة مارتشيكا", "Marchica"],
  kenitra: ["the Sebou River", "le fleuve Sebou", "نهر سبو", "Oued Sebou"],
  el_jadida: [
    "the Portuguese city of Mazagan",
    "la cité portugaise de Mazagan",
    "الحي البرتغالي",
    "l7ay lbert9izi",
  ],
  safi: ["Potters’ Hill", "la colline des potiers", "تل الخزف", "Tell Lkhezef"],
  beni_mellal: ["Ain Asserdoun", "Aïn Asserdoun", "عين أسردون", "3in Asserdoun"],
  ifrane: ["the stone lion", "le lion de pierre", "تمثال الأسد", "Sbe3 dyal l7jer"],
  taza: [
    "Tazekka National Park",
    "le parc national de Tazekka",
    "المنتزه الوطني لتازكة",
    "Parc Tazekka",
  ],
  tiznit: ["the city walls", "les remparts", "أسوار المدينة", "sour lmdina"],
};
export const guides = __GUIDES__.map((city) => ({ ...city, slug: city.id.replaceAll("_", "-") }));
export const languages: Language[] = ["en", "fr", "ar", "darija"];
export const site = {
  brand: "IA BLADI",
  origin: "https://iabladi.ma",
  publisher: "GoToDev",
  company: "https://gotodev.ma/",
  defaultLanguage: "en" as Language,
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  image: "/images/og/home.jpg",
};
export const code = (l: Language) => (l === "darija" ? "ary" : l);
export function route(path: string) {
  const parts = path.replace(/^\/|\/$/g, "").split("/");
  const prefix = languages.find((l) => l !== "en" && code(l) === parts[0]);
  if (prefix) parts.shift();
  return { language: prefix ?? site.defaultLanguage, slug: parts.join("/") };
}
export function href(l: Language, slug = "") {
  return "/" + [l === "en" ? "" : code(l), slug].filter(Boolean).join("/");
}
export const routes = languages.flatMap((l) =>
  ["", "about", ...guides.map((c) => c.slug)].map((s) => href(l, s)),
);
const home: Record<Language, [string, string]> = {
  en: [
    "Morocco Travel Guide & 360° Virtual Tours",
    "Discover 25 Moroccan destinations with IA BLADI. Explore historic medinas, local food and 360° virtual tours with multilingual AI travel guides.",
  ],
  fr: [
    "Guide du Maroc et visites virtuelles à 360°",
    "Parcourez 25 destinations au Maroc sur une carte interactive. Interrogez nos guides IA sur les médinas, la cuisine locale et les visites à 360°.",
  ],
  ar: [
    "دليل السفر إلى المغرب وجولات افتراضية بزاوية 360°",
    "استكشف 25 وجهة مغربية على خريطة تفاعلية، وتعرّف على المدن العتيقة والمطبخ المغربي مع مرشد ذكي وجولات افتراضية.",
  ],
  darija: [
    "Fin nemchi f Lmghrib?",
    "Ktachef 25 wjha f Lmghrib. Swel dalil dyalek 3la lmakla w lmdoun l9dam, w dour f lmdina b 360°.",
  ],
};
export function page(l: Language, slug: string) {
  const t = strings[l];
  const city = guides.find((c) => c.slug === slug);
  const name = city?.names[l] ?? "";
  const landmark = city ? landmarks[city.id]?.[languages.indexOf(l)] : "";
  if (city && !landmark) throw Error(`Missing landmark: ${slug}/${l}`);
  const guide = {
    en: `${name} Travel Guide & 360° Tour`,
    fr: `Visiter ${name} : guide et visite à 360°`,
    ar: `دليل ${name} وجولة افتراضية`,
    darija: `Chno nzour f ${name}?`,
  }[l];
  const intro = {
    en: `Ask your AI guide about ${landmark}, local dishes and what to see in ${name}.`,
    fr: `Que voir à ${name} ? Découvrez ${landmark} et demandez à votre guide IA quelle spécialité locale goûter.`,
    ar: `اسأل مرشدك الذكي عن ${landmark} وأشهر الأطباق التي يمكنك تذوّقها في ${name}.`,
    darija: `Swel dalil dyalek 3la ${landmark}, chno tzour w fin takol f ${name}.`,
  }[l];
  const missing = !!slug && !city && slug !== "about";
  const [title, description] = city
    ? [guide, `${city.tagline[l].replace(/([^.!?؟…])$/, "$1.")} ${intro}`]
    : !slug
      ? home[l]
      : missing
        ? [`404 · ${t.common.notFound}`, t.common.missingPage]
        : [t.nav.about, t.about.noteText];
  const url = site.origin + href(l, slug);
  const image = site.origin + (city ? `/images/og/${city.slug}.jpg` : site.image);
  const alt = `${site.brand} — ${t.hero.guideHead} · ${name || t.about.place}`;
  return {
    l,
    slug,
    city,
    name,
    landmark,
    missing,
    url,
    image,
    alt,
    title: `${title} | ${site.brand}`,
    description,
    h1: city
      ? guide
      : slug
        ? t.about.openingTitle
        : [t.hero.titleLead, t.hero.titleMiddle, t.hero.titleAccent].join(" "),
    dir: isRtl(l) ? "rtl" : "ltr",
  };
}
export type Page = ReturnType<typeof page>;
