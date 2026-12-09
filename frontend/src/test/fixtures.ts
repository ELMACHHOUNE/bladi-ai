import type { CityEntry, ContextEntry } from "@/types";

const localized = (value: string) => ({
  en: value,
  fr: value,
  ar: value,
  darija: value,
});

const list = (value: string) => ({
  en: [value],
  fr: [value],
  ar: [value],
  darija: [value],
});

export const fesFixture: CityEntry = {
  id: "fes",
  kind: "city",
  names: localized("Fes"),
  tagline: localized("The oldest medina still turning."),
  persona: {
    name: localized("Hamza"),
    bio: "A patient guide through the medina.",
    style: "warm, precise, curious",
  },
  greetings: localized("Salam, I am Hamza."),
  suggestions: list("Where should I begin?"),
  facts: {
    summary: "Fes is home to the oldest continuously operating medina in Morocco.",
    history: ["Founded in the 9th century."],
    landmarks: ["Al-Qarawiyyin"],
    food: ["Harira"],
    crafts: ["Zellij"],
    festivals: ["Fes World Sacred Music Festival"],
    tips: ["Start early."],
  },
  sources: [],
  knowledge_status: "curated_verified",
  region: "Fès-Meknès",
  lat: 34.033,
  lng: -5.0,
  accent: "#0F766E",
  featured: true,
  portrait: true,
};

export const moroccoFixture: ContextEntry = {
  id: "morocco",
  kind: "context",
  names: localized("Morocco"),
  tagline: localized("One country, many conversations."),
  persona: {
    name: localized("Halqa"),
    bio: "A host for the whole circle.",
    style: "welcoming",
  },
  greetings: localized("Salam, I am Halqa."),
  suggestions: list("Where should I start?"),
  facts: {
    summary: "A guide to the whole country.",
    history: [],
    landmarks: [],
    food: [],
    crafts: [],
    festivals: [],
    tips: [],
  },
  sources: [],
  knowledge_status: "curated",
};
