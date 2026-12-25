import { ArrowRight, ArrowUpRight, Check, Languages, Menu, X } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

import { LanguageFlag } from "@/components/LanguageFlags";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Link } from "@/components/Link";
import { ParticleAgent } from "@/components/ui/particle-agent";
import { languageOptions } from "@/i18n/languages";
import { useLanguage } from "@/i18n/LanguageProvider";
import { languageNames } from "@/i18n/strings";

export interface AboutCard {
  art: string;
  title: string;
  text: string;
  alt: string;
}

export interface AboutFact {
  title: string;
  value: string;
}

export interface AboutScrollCopy {
  brand: string;
  place: string;
  back: string;
  openingKicker: string;
  openingTitle: string;
  noteNumber: string;
  noteText: string;
  statement: readonly string[];
  brandNote: string;
  targetKicker: string;
  targetTitle: string;
  ctaLabel: string;
  ctaRing: string;
  houseKicker: string;
  houseTitleBefore: string;
  houseTitleItalic: string;
  houseText: string;
  sceneNote: string;
  facts: readonly AboutFact[];
  roomsKicker: string;
  roomsTitleBefore: string;
  roomsTitleItalic: string;
  roomsCta: string;
  rooms: readonly AboutCard[];
  disclaimer: string;
}

interface ArrivalPalaceScrollProps {
  copy: AboutScrollCopy;
  rtl?: boolean;
  onOpenMap: () => void;
  onOpenHome?: () => void;
  onOpenCities?: () => void;
}

/* The palace film and its stills, exactly as shipped with the
   arrival-palace-scroll component: a slow drive towards a dusk courtyard,
   scrubbed by the scroll, plus three stills from the same take. */
const FILM_WEBM_LARGE =
  "https://cdn.21st.dev/assets/mirror/34/3498d12907e4dfba681c054a5aaebc46deed0fa51e9cc58adbfd7d96e86c425d.webm";
const FILM_MP4_LARGE =
  "https://cdn.21st.dev/assets/mirror/8a/8a1a09c935d9e62af10e30c8cdfab2025876d518cd21aad9aea55dfc8fa36566.mp4";
const FILM_WEBM =
  "https://cdn.21st.dev/assets/mirror/b5/b53eca8efc99193bfbd09e482a9d86aa86b44ddffd5c1be467511364b1a11d9f.webm";
const FILM_MP4 =
  "https://cdn.21st.dev/assets/mirror/b6/b6a771ced9b5a916301cafa6cef4ba34f59775ebbc70b42f268158c25a08512a.mp4";
const WIDE = "(min-width: 1000px)";
const POSTER =
  "https://cdn.21st.dev/assets/mirror/d8/d8ed81c5636e431eb2c1417528f68ce48ee2688c45ece4b52814a6892a213060.webp";
const H264_LARGE = 'video/mp4; codecs="avc1.640032"';
const H264 = 'video/mp4; codecs="avc1.64001f"';

type Beat = { enter: readonly [number, number]; exit: readonly [number, number] };

const SHOWN = [-1, -0.5] as const;
const NEVER = [2, 2] as const;

/* When each piece arrives and leaves, as a share of the drive. The pacing is
   the design: the opening holds, the gate note stands while the alley nearly
   rests, the three lines gather at the pool and leave together, then the
   close settles. */
const BEATS = {
  nav: { enter: SHOWN, exit: NEVER },
  kicker: { enter: SHOWN, exit: [0.16, 0.205] },
  title: { enter: SHOWN, exit: [0.168, 0.22] },
  noteNumber: { enter: [0.315, 0.345], exit: [0.405, 0.45] },
  noteText: { enter: [0.322, 0.355], exit: [0.41, 0.458] },
  row1: { enter: [0.545, 0.57], exit: [0.71, 0.748] },
  row2: { enter: [0.57, 0.595], exit: [0.71, 0.748] },
  row3: { enter: [0.595, 0.62], exit: [0.71, 0.748] },
  brand: { enter: [0.55, 0.575], exit: [0.71, 0.748] },
  kicker2: { enter: [0.845, 0.87], exit: NEVER },
  title2: { enter: [0.852, 0.885], exit: NEVER },
  cta: { enter: [0.875, 0.905], exit: NEVER },
} satisfies Record<string, Beat>;

type Name = keyof typeof BEATS;

const ZOOM = 0.055;
const HUB = 4;

/** Frames a second in the film; seeks are asked for in whole frames. */
const FRAME_RATE = 24;
/** Seconds into the take where the camera is held: a frame short of the end,
    because seeking onto the very last one fires `ended` and some browsers
    then show the first. */
const HALT = 7.89;

/* Scroll progress against film seconds. The flat stretches are where a line
   is read; the steep ones are where the camera travels and nothing is
   written. */
const TRAVEL: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.2, 1.15],
  [0.32, 2.45],
  [0.44, 2.85],
  [0.54, 4.1],
  [0.74, 5.48],
  [0.84, 6.87],
  [0.95, HALT],
];
const FILM_END = TRAVEL[TRAVEL.length - 1][0];

/* Tangents for a monotone cubic through TRAVEL, worked out once. */
const TANGENTS = (() => {
  const n = TRAVEL.length;
  const d: number[] = [];
  for (let i = 0; i < n - 1; i += 1) {
    d.push((TRAVEL[i + 1][1] - TRAVEL[i][1]) / (TRAVEL[i + 1][0] - TRAVEL[i][0]));
  }
  const m = new Array<number>(n);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i += 1) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i += 1) {
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const q = a * a + b * b;
    if (q > 9) {
      const t = 3 / Math.sqrt(q);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  return m;
})();

/** The film second for a share of the drive. */
const filmTime = (p: number) => {
  if (p >= FILM_END) return HALT;
  let i = 0;
  while (i < TRAVEL.length - 2 && p > TRAVEL[i + 1][0]) i += 1;
  const [x0, y0] = TRAVEL[i];
  const [x1, y1] = TRAVEL[i + 1];
  const h = x1 - x0;
  const t = Math.min(1, Math.max(0, (p - x0) / h));
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * y0 +
    (t3 - 2 * t2 + t) * h * TANGENTS[i] +
    (-2 * t3 + 3 * t2) * y1 +
    (t3 - t2) * h * TANGENTS[i + 1]
  );
};

const DUSK: (Beat & { coverage: number })[] = [
  { enter: [0.29, 0.33], exit: [0.44, 0.49], coverage: 0.2 },
  { enter: [0.8, 0.87], exit: NEVER, coverage: 0.34 },
];

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const arrive = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
const walk = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const driveOn = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * (1.6 - 0.6 * t));

const STILE = `
.arrival-palace-scroll {
  --aps-grotesk: "Plus Jakarta Sans Variable", ui-sans-serif, system-ui, sans-serif;
  --aps-serif: "Fraunces Variable", ui-serif, Georgia, serif;
  --aps-elfenbein: #f3ebe0;
  --aps-gold: #c9a468;
  --aps-nacht: #0a0705;
  --aps-base: #141312;
  --aps-base-high: #1d1c1a;
  --aps-text-soft: rgba(243, 235, 224, 0.64);
  position: relative;
  width: 100%;
  background: var(--aps-base);
  color: var(--aps-elfenbein);
  font-family: var(--aps-grotesk);
  isolation: isolate;
}
.arrival-palace-scroll *,
.arrival-palace-scroll *::before,
.arrival-palace-scroll *::after { box-sizing: border-box; }

.arrival-palace-scroll .aps-segment {
  position: relative;
  height: 700svh;
  background: var(--aps-base);
  color: var(--aps-elfenbein);
  isolation: isolate;
}

.arrival-palace-scroll .aps-frame {
  position: sticky;
  top: 0;
  z-index: 1;
  width: 100%;
  height: 100svh;
  overflow: hidden;
}

.arrival-palace-scroll .aps-film {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform-origin: 50% 52%;
  pointer-events: none;
  user-select: none;
}

.arrival-palace-scroll .aps-veil {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(
      to bottom,
      rgba(10, 7, 5, 0.3) 0%,
      rgba(10, 7, 5, 0.23) 4.5%,
      rgba(10, 7, 5, 0.168) 9%,
      rgba(10, 7, 5, 0.117) 13.5%,
      rgba(10, 7, 5, 0.075) 18%,
      rgba(10, 7, 5, 0.042) 22.5%,
      rgba(10, 7, 5, 0.019) 27%,
      rgba(10, 7, 5, 0.005) 31.5%,
      rgba(10, 7, 5, 0) 36%
    ),
    linear-gradient(
      to top,
      rgba(10, 7, 5, 0.6) 0%,
      rgba(10, 7, 5, 0.46) 5.5%,
      rgba(10, 7, 5, 0.34) 11%,
      rgba(10, 7, 5, 0.235) 16.5%,
      rgba(10, 7, 5, 0.15) 22%,
      rgba(10, 7, 5, 0.084) 27.5%,
      rgba(10, 7, 5, 0.038) 33%,
      rgba(10, 7, 5, 0.01) 38.5%,
      rgba(10, 7, 5, 0) 44%
    ),
    linear-gradient(
      to right,
      rgba(10, 7, 5, 0.4) 0%,
      rgba(10, 7, 5, 0.306) 6%,
      rgba(10, 7, 5, 0.225) 12%,
      rgba(10, 7, 5, 0.156) 18%,
      rgba(10, 7, 5, 0.1) 24%,
      rgba(10, 7, 5, 0.056) 30%,
      rgba(10, 7, 5, 0.025) 36%,
      rgba(10, 7, 5, 0.006) 42%,
      rgba(10, 7, 5, 0) 48%
    );
}

.arrival-palace-scroll .aps-dusk {
  position: absolute;
  inset: 0;
  background: var(--aps-nacht);
  opacity: 0;
  pointer-events: none;
}

.arrival-palace-scroll .aps-grain-track {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
}
.arrival-palace-scroll .aps-grain {
  position: sticky;
  top: 0;
  width: 100%;
  height: 100vh;
  height: 100lvh;
  background-repeat: repeat;
  image-rendering: pixelated;
}

.arrival-palace-scroll .aps-outro {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
  height: 56svh;
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    rgba(20, 19, 18, 0) 0%,
    rgba(20, 19, 18, 0.016) 11.75%,
    rgba(20, 19, 18, 0.049) 17.63%,
    rgba(20, 19, 18, 0.104) 23.5%,
    rgba(20, 19, 18, 0.18) 29.38%,
    rgba(20, 19, 18, 0.275) 35.25%,
    rgba(20, 19, 18, 0.384) 41.13%,
    rgba(20, 19, 18, 0.5) 47%,
    rgba(20, 19, 18, 0.616) 52.88%,
    rgba(20, 19, 18, 0.725) 58.75%,
    rgba(20, 19, 18, 0.82) 64.63%,
    rgba(20, 19, 18, 0.896) 70.5%,
    rgba(20, 19, 18, 0.951) 76.38%,
    rgba(20, 19, 18, 0.984) 82.25%,
    rgba(20, 19, 18, 0.998) 88.13%,
    rgb(20, 19, 18) 94%,
    rgb(20, 19, 18) 100%
  );
}
.arrival-palace-scroll .aps-outro::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: 4px;
  background: var(--aps-base);
}

.arrival-palace-scroll .aps-nav {
  --aps-pass-edge: max(32px, (100vw - 1440px) / 2);
  --aps-pass-size: 74px;
  --aps-nav-gutter: clamp(20px, 2vw, 28px);
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 18px;
  padding: 28px calc(var(--aps-pass-edge) + var(--aps-pass-size) + var(--aps-nav-gutter));
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.34em;
  text-transform: uppercase;
  color: rgba(243, 235, 224, 0.72);
}
.arrival-palace-scroll .aps-nav-brand {
  color: var(--aps-elfenbein);
  white-space: nowrap;
}
.arrival-palace-scroll .aps-nav a {
  color: inherit;
  text-decoration: none;
  transition: color 0.45s ease;
}
.arrival-palace-scroll .aps-nav a:hover,
.arrival-palace-scroll .aps-nav a:focus-visible { color: var(--aps-elfenbein); }
.arrival-palace-scroll .aps-nav a:focus-visible {
  outline: 1px solid currentColor;
  outline-offset: 2px;
}
.arrival-palace-scroll .aps-nav-brand i {
  font-style: normal;
  margin-inline-start: 1em;
  color: rgba(243, 235, 224, 0.42);
}
.arrival-palace-scroll .aps-nav-place { text-align: center; white-space: nowrap; }
.arrival-palace-scroll .aps-nav-end {
  justify-self: end;
  display: inline-flex;
  align-items: center;
  gap: 18px;
  flex-shrink: 0;
  white-space: nowrap;
}
.arrival-palace-scroll .aps-lang {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: rgba(243, 235, 224, 0.55);
}
.arrival-palace-scroll .aps-lang > svg {
  flex-shrink: 0;
  transition: color 0.45s ease;
}
.arrival-palace-scroll .aps-lang:hover > svg { color: var(--aps-elfenbein); }
.arrival-palace-scroll .aps-lang-group {
  border-color: rgba(243, 235, 224, 0.18);
  background: rgba(243, 235, 224, 0.06);
  letter-spacing: 0;
}
.arrival-palace-scroll .aps-lang-group button {
  color: rgba(243, 235, 224, 0.6);
  letter-spacing: 0.08em;
}
.arrival-palace-scroll .aps-lang-group button:hover {
  color: var(--aps-elfenbein);
}
.arrival-palace-scroll .aps-lang-group button[aria-pressed="true"] {
  background: var(--aps-gold);
  color: var(--aps-base);
}
.arrival-palace-scroll .aps-lang-select {
  border-color: rgba(243, 235, 224, 0.18);
  background: rgba(20, 19, 18, 0.85);
  color: var(--aps-elfenbein);
  letter-spacing: 0;
  text-transform: none;
}
.arrival-palace-scroll .aps-lang-select option { color: #1b1b2f; }
.arrival-palace-scroll .aps-nav-back {
  justify-self: end;
  display: inline-flex;
  align-items: center;
  gap: 0.7em;
  margin: -8px;
  padding: 8px;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.45s ease;
}
.arrival-palace-scroll .aps-nav-back:hover,
.arrival-palace-scroll .aps-nav-back:focus-visible { color: var(--aps-elfenbein); }
.arrival-palace-scroll .aps-nav-back:focus-visible { outline: 1px solid currentColor; outline-offset: 2px; }
.arrival-palace-scroll .aps-mobile-nav { display: none; }

.arrival-palace-scroll .aps-nav > * { animation: aps-rein 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.15s both; }
.arrival-palace-scroll .aps-rein {
  display: inline-block;
  animation: aps-rein 1.2s cubic-bezier(0.22, 1, 0.36, 1) 0.45s both;
}
.arrival-palace-scroll .aps-title .aps-rein { animation-delay: 0.65s; }
@keyframes aps-rein {
  from { opacity: 0; transform: translate3d(0, 14px, 0); }
  to { opacity: 1; transform: none; }
}
@keyframes aps-mobile-panel-in {
  from { opacity: 0; transform: translate3d(0, -6px, 0) scale(0.98); }
  to { opacity: 1; transform: none; }
}

.arrival-palace-scroll .aps-stage {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
}
.arrival-palace-scroll .aps-stage > * { position: absolute; }

.arrival-palace-scroll .aps-kicker {
  margin: 0;
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 0.34em;
  text-transform: uppercase;
  color: rgba(243, 235, 224, 0.7);
}
.arrival-palace-scroll .aps-title {
  margin: 0.42em 0 0;
  font-family: var(--aps-serif);
  font-style: italic;
  font-weight: 400;
  font-size: clamp(52px, 8.4vw, 124px);
  max-width: 8ch;
  line-height: 0.94;
  letter-spacing: -0.012em;
  color: var(--aps-elfenbein);
}
.arrival-palace-scroll .aps-opening {
  left: 6vw;
  right: 6vw;
  top: 33svh;
}
.arrival-palace-scroll .aps-note {
  left: 6vw;
  right: 6vw;
  bottom: 12svh;
  text-align: center;
}
.arrival-palace-scroll .aps-note-number {
  margin: 0;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--aps-gold);
}
.arrival-palace-scroll .aps-note-text {
  max-width: 24ch;
  margin: 14px auto 0;
  font-family: var(--aps-serif);
  font-size: clamp(22px, 2.1vw, 30px);
  line-height: 1.26;
  color: var(--aps-elfenbein);
  text-wrap: balance;
}
.arrival-palace-scroll .aps-statement {
  left: 6vw;
  right: 6vw;
  top: 26svh;
  max-width: 17ch;
  margin: 0;
  font-family: var(--aps-serif);
  font-weight: 400;
  font-size: clamp(40px, 6.2vw, 94px);
  line-height: 1.04;
  letter-spacing: -0.008em;
  color: var(--aps-elfenbein);
}
.arrival-palace-scroll .aps-statement span { display: block; }
.arrival-palace-scroll .aps-brand {
  right: 6vw;
  top: calc(26svh + 0.9em);
  margin: 0;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  text-align: right;
  color: rgba(243, 235, 224, 0.62);
}
.arrival-palace-scroll .aps-brand b { font-weight: 500; color: var(--aps-gold); }
.arrival-palace-scroll .aps-target {
  left: 6vw;
  right: 6vw;
  top: 23svh;
  text-align: center;
}
.arrival-palace-scroll .aps-target .aps-title {
  max-width: none;
  text-wrap: balance;
}
.arrival-palace-scroll .aps-cta-wrap {
  display: flex;
  justify-content: center;
  margin-top: 42px;
  pointer-events: auto;
}
.arrival-palace-scroll .aps-cta {
  position: relative;
  display: grid;
  place-items: center;
  width: 132px;
  height: 132px;
  padding: 0;
  border: 1px solid rgba(243, 235, 224, 0.4);
  border-radius: 50%;
  background: transparent;
  color: var(--aps-elfenbein);
  font: inherit;
  cursor: pointer;
  transition: border-color 0.5s ease, background-color 0.5s ease;
}
.arrival-palace-scroll .aps-cta:hover,
.arrival-palace-scroll .aps-cta:focus-visible {
  border-color: rgba(243, 235, 224, 0.85);
  background-color: rgba(243, 235, 224, 0.07);
}
.arrival-palace-scroll .aps-ring {
  position: absolute;
  inset: 0;
  animation: aps-dreht 34s linear infinite;
}
.arrival-palace-scroll .aps-ring svg { display: block; width: 100%; height: 100%; }
.arrival-palace-scroll .aps-ring text {
  font-family: var(--aps-grotesk);
  font-size: 9.2px;
  font-weight: 500;
  letter-spacing: 0.02em;
  fill: rgba(243, 235, 224, 0.7);
}
.arrival-palace-scroll .aps-arrow { display: grid; place-items: center; }
.arrival-palace-scroll .aps-arrow svg { width: 19px; height: 19px; }
@keyframes aps-dreht {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.arrival-palace-scroll [data-aps] { opacity: 0; }

.arrival-palace-scroll .aps-house {
  padding: 0 6vw 0;
  text-align: center;
}
.arrival-palace-scroll .aps-label {
  display: block;
  margin: 0;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--aps-gold);
}
.arrival-palace-scroll .aps-house-title {
  max-width: 15ch;
  margin: 30px auto 0;
  font-family: var(--aps-serif);
  font-weight: 400;
  font-size: clamp(40px, 5.4vw, 80px);
  line-height: 1.02;
  letter-spacing: -0.01em;
  color: var(--aps-elfenbein);
  text-wrap: balance;
}
.arrival-palace-scroll .aps-italic {
  font-family: var(--aps-serif);
  font-style: italic;
  font-weight: 400;
}
.arrival-palace-scroll .aps-house-text {
  max-width: 34rem;
  margin: 40px auto 0;
  font-size: clamp(16px, 1.2vw, 18px);
  line-height: 1.75;
  color: var(--aps-text-soft);
}
.arrival-palace-scroll .aps-scene-note {
  max-width: 34rem;
  margin: 22px auto 0;
  font-size: 12px;
  line-height: 1.6;
  color: rgba(243, 235, 224, 0.4);
}
.arrival-palace-scroll .aps-facts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 40px clamp(48px, 8vw, 128px);
  margin: clamp(64px, 7vw, 104px) 0 0;
}
.arrival-palace-scroll .aps-facts dd { margin: 0; }
.arrival-palace-scroll .aps-fact-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--aps-gold);
}
.arrival-palace-scroll .aps-fact-title svg { width: 15px; height: 15px; flex: none; }
.arrival-palace-scroll .aps-fact-value {
  display: block;
  margin-top: 14px;
  font-family: var(--aps-serif);
  font-size: clamp(22px, 1.9vw, 28px);
  line-height: 1.2;
  color: var(--aps-elfenbein);
}
.arrival-palace-scroll .aps-full {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 50px;
  padding: 0 20px 0 22px;
  border: 0;
  border-radius: 8px;
  background: var(--aps-gold);
  color: var(--aps-base);
  font-family: var(--aps-grotesk);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.35s ease;
}
.arrival-palace-scroll .aps-full:hover,
.arrival-palace-scroll .aps-full:focus-visible { background: #d6b47c; }
.arrival-palace-scroll .aps-full:focus-visible {
  outline: 1px solid var(--aps-gold);
  outline-offset: 3px;
}
.arrival-palace-scroll .aps-full svg {
  width: 16px;
  height: 16px;
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.arrival-palace-scroll .aps-full:hover svg,
.arrival-palace-scroll .aps-full:focus-visible svg { transform: translateX(3px); }

.arrival-palace-scroll .aps-rooms {
  padding: 0 6vw clamp(136px, 15vw, 224px);
}
.arrival-palace-scroll .aps-rooms-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 36px 48px;
}
.arrival-palace-scroll .aps-rooms-title {
  max-width: 17ch;
  margin: 24px 0 0;
  font-family: var(--aps-serif);
  font-weight: 400;
  font-size: clamp(34px, 3.7vw, 56px);
  line-height: 1.06;
  letter-spacing: -0.008em;
  color: var(--aps-elfenbein);
  text-wrap: balance;
}
.arrival-palace-scroll .aps-raster {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(28px, 3.3vw, 52px);
  margin: clamp(64px, 7.4vw, 112px) 0 0;
  padding: 0;
  list-style: none;
}
.arrival-palace-scroll .aps-room-image {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 12px;
  background: var(--aps-base-high);
}
.arrival-palace-scroll .aps-room-image img {
  position: absolute;
  left: 0;
  top: -10%;
  display: block;
  width: 100%;
  height: 120%;
  object-fit: cover;
  object-position: center 30%;
}
.arrival-palace-scroll .aps-room-art {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 30px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--aps-gold);
}
.arrival-palace-scroll .aps-room-art svg { width: 16px; height: 16px; flex: none; }
.arrival-palace-scroll .aps-room-title {
  margin: 16px 0 0;
  font-family: var(--aps-serif);
  font-weight: 400;
  font-size: clamp(26px, 2.2vw, 32px);
  line-height: 1.1;
  color: var(--aps-elfenbein);
}
.arrival-palace-scroll .aps-room-text {
  max-width: 34ch;
  margin: 14px 0 0;
  font-size: 15px;
  line-height: 1.7;
  color: var(--aps-text-soft);
}
.arrival-palace-scroll .aps-disclaimer {
  max-width: 46rem;
  margin: 0 auto;
  padding: 0 6vw clamp(64px, 8vw, 96px);
  text-align: center;
  font-size: 11px;
  line-height: 1.7;
  color: rgba(243, 235, 224, 0.38);
}

@media (max-width: 1199.98px) {
  .arrival-palace-scroll .aps-nav { grid-template-columns: 1fr auto; }
  .arrival-palace-scroll .aps-nav-place { display: none; }
}
@media (max-width: 1023px) {
  .arrival-palace-scroll .aps-nav {
    --aps-pass-edge: 20px;
    --aps-pass-size: 60px;
    --aps-nav-gutter: 20px;
  }
}

@media (max-width: 820px) {
  .arrival-palace-scroll .aps-segment { height: 490svh; }
  .arrival-palace-scroll .aps-outro { height: 46svh; }
  .arrival-palace-scroll .aps-nav {
    gap: 12px;
    padding-block: 22px;
    letter-spacing: 0.22em;
  }
  .arrival-palace-scroll .aps-opening { left: 7vw; right: 7vw; top: 50svh; }
  .arrival-palace-scroll .aps-title { font-size: clamp(42px, 13vw, 76px); }
  .arrival-palace-scroll .aps-note { left: 7vw; right: 7vw; bottom: 13svh; }
  .arrival-palace-scroll .aps-note-text { font-size: 22px; }
  .arrival-palace-scroll .aps-statement {
    left: 7vw;
    right: 7vw;
    top: 42svh;
    max-width: none;
    font-size: clamp(36px, 11.5vw, 68px);
  }
  .arrival-palace-scroll .aps-brand {
    left: 7vw;
    right: auto;
    top: calc(42svh - 30px);
    text-align: left;
  }
  .arrival-palace-scroll .aps-target { left: 7vw; right: 7vw; top: 32svh; }
  .arrival-palace-scroll .aps-facts { flex-direction: column; gap: 34px; margin-top: 56px; }
  .arrival-palace-scroll .aps-fact-value { margin-top: 10px; font-size: 22px; }
  .arrival-palace-scroll .aps-cta-wrap { margin-top: 30px; }
  .arrival-palace-scroll .aps-cta { width: 108px; height: 108px; }
  .arrival-palace-scroll .aps-house { padding-left: 7vw; padding-right: 7vw; }
  .arrival-palace-scroll .aps-house-title { margin-top: 24px; }
  .arrival-palace-scroll .aps-house-text { margin-top: 32px; }
  .arrival-palace-scroll .aps-rooms { padding-left: 7vw; padding-right: 7vw; }
  .arrival-palace-scroll .aps-rooms-title { margin-top: 20px; }
  .arrival-palace-scroll .aps-raster { grid-template-columns: 1fr; gap: 72px; }
  .arrival-palace-scroll .aps-room-art { margin-top: 24px; }
}

@media (max-width: 639.98px) {
  .arrival-palace-scroll .aps-nav {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: calc(env(safe-area-inset-top, 0px) + 10px) 14px 0;
    letter-spacing: 0.22em;
  }
  .arrival-palace-scroll .aps-nav-brand a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding-inline: 10px;
  }
  .arrival-palace-scroll .aps-nav-brand i { display: none; }
  .arrival-palace-scroll .aps-nav-end { display: none; }
  .arrival-palace-scroll .aps-mobile-nav {
    display: block;
    position: absolute;
    top: calc(env(safe-area-inset-top, 0px) + 10px);
    right: 14px;
  }
  .arrival-palace-scroll .aps-mobile-toggle {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 1px solid rgba(243, 235, 224, 0.24);
    border-radius: 999px;
    background: rgba(20, 19, 18, 0.5);
    color: var(--aps-elfenbein);
    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      background 0.3s ease,
      border-color 0.3s ease,
      color 0.3s ease;
  }
  .arrival-palace-scroll .aps-mobile-toggle:hover,
  .arrival-palace-scroll .aps-mobile-toggle:focus-visible {
    border-color: rgba(243, 235, 224, 0.45);
    background: rgba(20, 19, 18, 0.72);
  }
  .arrival-palace-scroll .aps-mobile-toggle:focus-visible {
    outline: 2px solid var(--aps-gold);
    outline-offset: 3px;
  }
  .arrival-palace-scroll .aps-mobile-toggle[aria-expanded="true"] {
    border-color: var(--aps-gold);
    background: var(--aps-gold);
    color: var(--aps-base);
  }
  .arrival-palace-scroll .aps-mobile-panel {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    width: min(236px, calc(100vw - 100px));
    max-height: calc(100dvh - 84px);
    overflow-y: auto;
    padding: 12px 10px 10px;
    border: 1px solid rgba(243, 235, 224, 0.16);
    border-radius: 20px;
    background: rgba(20, 19, 18, 0.94);
    -webkit-backdrop-filter: blur(18px);
    backdrop-filter: blur(18px);
    box-shadow: 0 26px 64px -28px rgba(0, 0, 0, 0.85);
    color: var(--aps-elfenbein);
    font-size: 12px;
    letter-spacing: normal;
    text-transform: none;
    text-align: start;
  }
  .arrival-palace-scroll .aps-mobile-panel-heading {
    margin: 2px 8px 8px;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: rgba(243, 235, 224, 0.48);
  }
  .arrival-palace-scroll .aps-mobile-langs {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .arrival-palace-scroll .aps-mobile-lang {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 44px;
    padding: 8px 10px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: rgba(243, 235, 224, 0.7);
    font: inherit;
    font-weight: 600;
    text-align: start;
    cursor: pointer;
    transition:
      background 0.25s ease,
      color 0.25s ease;
  }
  .arrival-palace-scroll .aps-mobile-lang:hover,
  .arrival-palace-scroll .aps-mobile-lang:focus-visible {
    background: rgba(243, 235, 224, 0.07);
    color: var(--aps-elfenbein);
  }
  .arrival-palace-scroll .aps-mobile-lang:focus-visible {
    outline: 1px solid var(--aps-gold);
    outline-offset: -1px;
  }
  .arrival-palace-scroll .aps-mobile-lang[aria-pressed="true"] {
    background: rgba(201, 164, 104, 0.16);
    color: var(--aps-elfenbein);
  }
  .arrival-palace-scroll .aps-mobile-lang-check {
    margin-inline-start: auto;
    color: var(--aps-gold);
  }
  .arrival-palace-scroll .aps-mobile-back {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6em;
    width: 100%;
    min-height: 44px;
    margin-top: 8px;
    padding: 10px 12px;
    border: 0;
    border-radius: 999px;
    background: var(--aps-gold);
    color: var(--aps-base);
    font: inherit;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    cursor: pointer;
    transition:
      background 0.25s ease,
      color 0.25s ease;
  }
  .arrival-palace-scroll .aps-mobile-back:hover { background: var(--aps-elfenbein); }
  .arrival-palace-scroll .aps-mobile-back:focus-visible {
    outline: 2px solid var(--aps-elfenbein);
    outline-offset: 2px;
  }
  .arrival-palace-scroll[dir="rtl"] .aps-mobile-panel-heading,
  .arrival-palace-scroll[dir="rtl"] .aps-mobile-back { letter-spacing: 0; }
}

@media (prefers-reduced-motion: no-preference) {
  .arrival-palace-scroll .aps-mobile-panel {
    animation: aps-mobile-panel-in 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
}

@media (prefers-reduced-motion: reduce) {
  .arrival-palace-scroll .aps-segment { height: 100svh; }
  .arrival-palace-scroll .aps-outro { height: 9svh; }
  .arrival-palace-scroll .aps-dusk { opacity: 0.22; }
  .arrival-palace-scroll [data-aps] { opacity: 1; }
  .arrival-palace-scroll .aps-ring,
  .arrival-palace-scroll .aps-nav > *,
  .arrival-palace-scroll .aps-rein { animation: none; }
  .arrival-palace-scroll .aps-stage {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    padding: 12svh 6vw 14svh;
  }
  .arrival-palace-scroll .aps-title { font-size: clamp(42px, 6.2vw, 88px); }
  .arrival-palace-scroll .aps-stage > * {
    position: static;
    left: auto;
    right: auto;
    top: auto;
    bottom: auto;
    max-width: 22ch;
    text-align: left;
  }
  .arrival-palace-scroll .aps-statement,
  .arrival-palace-scroll .aps-brand,
  .arrival-palace-scroll .aps-target-word { display: none; }
  .arrival-palace-scroll .aps-note { margin-top: 26px; max-width: 34ch; }
  .arrival-palace-scroll .aps-note-text { margin-left: 0; font-size: clamp(18px, 1.7vw, 24px); }
  .arrival-palace-scroll .aps-cta-wrap { justify-content: flex-start; margin-top: 34px; }
  .arrival-palace-scroll .aps-room-image img { top: 0; height: 100%; }
}
`;

const GRAIN = { bright: 0.034, dark: 0.056, tile: 256 };

const grainTile = () => {
  const c = document.createElement("canvas");
  c.width = GRAIN.tile;
  c.height = GRAIN.tile;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const image = ctx.createImageData(GRAIN.tile, GRAIN.tile);
  const d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    const bright = Math.random() < 0.5;
    const value = bright ? 255 : 0;
    d[i] = value;
    d[i + 1] = value;
    d[i + 2] = value;
    d[i + 3] = Math.round(Math.random() * (bright ? GRAIN.bright : GRAIN.dark) * 255);
  }
  ctx.putImageData(image, 0, 0);
  return c.toDataURL("image/png");
};

export function ArrivalPalaceScroll({
  copy,
  rtl = false,
  onOpenMap,
  onOpenHome = onOpenMap,
  onOpenCities = onOpenMap,
}: ArrivalPalaceScrollProps) {
  const reduce = useReducedMotion();
  const calm = !!reduce;
  const { t, language, setLanguage } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const segment = useRef<HTMLDivElement>(null);
  const frameBox = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const blende = useRef<HTMLDivElement>(null);
  const grain = useRef<HTMLDivElement>(null);
  const mobileNav = useRef<HTMLDivElement>(null);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const mobilePanel = useRef<HTMLDivElement>(null);
  const lane = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const mobileMenuId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  useEffect(() => {
    const el = grain.current;
    if (!el) return;
    const tile = grainTile();
    if (!tile) return;
    const side = GRAIN.tile / (window.devicePixelRatio || 1);
    el.style.backgroundImage = `url(${tile})`;
    el.style.backgroundSize = `${side}px ${side}px`;
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnPointerDown = (event: PointerEvent) => {
      if (!mobileNav.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const closeOnKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      mobileToggle.current?.focus();
    };
    const desktop = window.matchMedia("(min-width: 640px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnPointerDown);
    document.addEventListener("keydown", closeOnKeyDown);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("pointerdown", closeOnPointerDown);
      document.removeEventListener("keydown", closeOnKeyDown);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const frame = requestAnimationFrame(() => {
      const panel = mobilePanel.current;
      if (!panel) return;
      const active =
        panel.querySelector<HTMLButtonElement>('.aps-mobile-lang[aria-pressed="true"]') ??
        panel.querySelector<HTMLButtonElement>("button");
      active?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [menuOpen]);

  useEffect(() => {
    if (calm) return;
    const el = segment.current;
    const image = frameBox.current;
    if (!el || !image) return;
    const v = film.current;

    /* A muted, inline video may be started without a touch, so it is started
       and stopped straight away: enough for the browser to load it and to
       show the frame a seek asks for. */
    let kicked = false;
    const wake = () => {
      if (kicked || !v) return;
      v.muted = true;
      v.defaultMuted = true;
      v.setAttribute("muted", "");
      const run = v.play();
      if (!run) return;
      run
        .then(() => {
          kicked = true;
          v.pause();
        })
        .catch(() => {});
    };
    wake();
    window.addEventListener("touchend", wake, { passive: true });
    window.addEventListener("pointerup", wake, { passive: true });

    const parts: Partial<Record<Name, HTMLElement>> = {};
    el.querySelectorAll<HTMLElement>("[data-aps-name]").forEach((node) => {
      const name = node.dataset.apsName as Name | undefined;
      if (name) parts[name] = node;
    });

    const last = new WeakMap<HTMLElement, Record<string, string>>();
    const write = (node: HTMLElement, property: string, value: string) => {
      let alt = last.get(node);
      if (!alt) last.set(node, (alt = {}));
      if (alt[property] === value) return;
      alt[property] = value;
      node.style.setProperty(property, value);
    };

    const set = (name: Name, p: number, travel = 18) => {
      const target = parts[name];
      if (!target) return;
      const t = BEATS[name];
      const enter = arrive(clamp((p - t.enter[0]) / (t.enter[1] - t.enter[0])));
      const exit = walk(clamp((p - t.exit[0]) / (t.exit[1] - t.exit[0])));
      const visibility = enter * (1 - exit);
      const blur = (1 - enter) * 3 + exit * 1.5;
      write(target, "opacity", visibility.toFixed(3));
      write(
        target,
        "transform",
        `translate3d(0, ${((1 - enter) * travel - exit * 8).toFixed(2)}px, 0)`,
      );
      write(target, "filter", blur < 0.01 ? "none" : `blur(${blur.toFixed(2)}px)`);
      write(target, "visibility", visibility < 0.002 ? "hidden" : "visible");
    };

    let frame = 0;
    let running = false;
    let erst = true;
    let actual = 0;
    let zoomActual = 0;
    let lastZoom = "";
    let lastTime = 0;

    const beat = (current: number) => {
      if (!running) return;
      frame = requestAnimationFrame(beat);

      const dt = lastTime ? Math.min(64, current - lastTime) : 16.7;
      lastTime = current;
      const follow = 1 - Math.pow(1 - 0.12, dt / 16.7);

      const high = image.clientHeight;
      const r = el.getBoundingClientRect();
      if (r.bottom < -high * 0.3 || r.top > window.innerHeight * 1.3) return;

      const range = Math.max(1, r.height - high);
      const goal = clamp(-r.top / range);
      if (erst) {
        actual = goal;
        erst = false;
      }
      actual += (goal - actual) * follow;
      if (Math.abs(goal - actual) < 0.0004) actual = goal;
      const p = actual;

      if (v) {
        const time = filmTime(p);
        const imageTime = Math.min((Math.floor(time * FRAME_RATE) + 0.5) / FRAME_RATE, HALT);
        if (v.readyState >= 1 && !v.seeking && Math.abs(v.currentTime - imageTime) > 0.03) {
          v.currentTime = imageTime;
        }
        const zoomTarget = clamp((-r.top - FILM_END * range) / ((1 - FILM_END) * range + high));
        zoomActual += (zoomTarget - zoomActual) * follow;
        if (Math.abs(zoomTarget - zoomActual) < 0.0004) zoomActual = zoomTarget;
        const z = driveOn(zoomActual);
        const size = `translate3d(0, ${(-HUB * z).toFixed(2)}px, 0) scale(${(1 + ZOOM * z).toFixed(4)})`;
        if (size !== lastZoom) {
          v.style.transform = size;
          lastZoom = size;
        }
      }

      set("nav", p, 10);
      set("kicker", p, 14);
      set("title", p, 22);
      set("noteNumber", p, 12);
      set("noteText", p, 16);
      set("row1", p, 20);
      set("row2", p, 20);
      set("row3", p, 20);
      set("brand", p, 10);
      set("kicker2", p, 14);
      set("title2", p, 20);
      set("cta", p, 18);

      const dark = blende.current;
      if (dark) {
        let coverage = 0;
        for (const d of DUSK) {
          const enter = walk(clamp((p - d.enter[0]) / (d.enter[1] - d.enter[0])));
          const exit = walk(clamp((p - d.exit[0]) / (d.exit[1] - d.exit[0])));
          coverage = Math.max(coverage, enter * (1 - exit) * d.coverage);
        }
        write(dark, "opacity", coverage.toFixed(3));
      }
    };

    const start = () => {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(beat);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const awake = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) start();
        else pause();
      },
      { rootMargin: "35% 0px" },
    );
    awake.observe(el);

    return () => {
      awake.disconnect();
      pause();
      window.removeEventListener("touchend", wake);
      window.removeEventListener("pointerup", wake);
    };
  }, [calm]);

  return (
    <section className="arrival-palace-scroll" dir={rtl ? "rtl" : "ltr"}>
      <style>{STILE}</style>

      <div className="aps-segment" ref={segment}>
        <div className="aps-frame" ref={frameBox}>
          <video
            ref={film}
            className="aps-film"
            poster={POSTER}
            preload={calm ? "none" : "auto"}
            muted
            playsInline
            disablePictureInPicture
            aria-hidden
          >
            <source src={FILM_MP4_LARGE} type={H264_LARGE} media={WIDE} />
            <source src={FILM_WEBM_LARGE} type="video/webm" media={WIDE} />
            <source src={FILM_MP4} type={H264} />
            <source src={FILM_WEBM} type="video/webm" />
          </video>

          <div className="aps-veil" aria-hidden />
          <div className="aps-dusk" ref={blende} aria-hidden />

          <nav className="aps-nav" data-aps data-aps-name="nav">
            <span className="aps-nav-brand">
              <Link
                to="/"
                onClick={(event) => {
                  event.preventDefault();
                  setMenuOpen(false);
                  onOpenHome();
                }}
              >
                {copy.brand}
              </Link>
              <i>/ 01</i>
            </span>
            <span className="aps-nav-place">
              <a
                href="#cities"
                onClick={(event) => {
                  event.preventDefault();
                  onOpenCities();
                }}
              >
                {copy.place}
              </a>
            </span>
            <div className="aps-nav-end">
              <span className="aps-lang">
                <Languages size={13} strokeWidth={1.5} aria-hidden />
                <LanguageSwitcher className="aps-lang-group" selectClassName="aps-lang-select" />
              </span>
              <button type="button" className="aps-nav-back" onClick={onOpenMap}>
                {copy.back}
                <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden />
              </button>
            </div>
            <div className="aps-mobile-nav" ref={mobileNav}>
              <button
                ref={mobileToggle}
                type="button"
                className="aps-mobile-toggle"
                aria-label={t.nav.menu}
                aria-expanded={menuOpen}
                aria-controls={mobileMenuId}
                onClick={() => setMenuOpen((open) => !open)}
              >
                {menuOpen ? (
                  <X size={18} strokeWidth={1.75} aria-hidden />
                ) : (
                  <Menu size={18} strokeWidth={1.75} aria-hidden />
                )}
              </button>
              <div
                id={mobileMenuId}
                ref={mobilePanel}
                className="aps-mobile-panel"
                hidden={!menuOpen}
              >
                <p className="aps-mobile-panel-heading">{t.language.label}</p>
                <div className="aps-mobile-langs" role="group" aria-label={t.language.label}>
                  {languageOptions.map((option) => {
                    const active = option === language;
                    return (
                      <button
                        key={option}
                        type="button"
                        className="aps-mobile-lang"
                        aria-pressed={active}
                        onClick={() => {
                          setMenuOpen(false);
                          setLanguage(option);
                        }}
                      >
                        <LanguageFlag language={option} />
                        <span>{languageNames[option]}</span>
                        {active ? (
                          <Check
                            size={14}
                            strokeWidth={1.75}
                            className="aps-mobile-lang-check"
                            aria-hidden
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="aps-mobile-back"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenMap();
                  }}
                >
                  {copy.back}
                  <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden />
                </button>
              </div>
            </div>
          </nav>

          <div className="aps-stage">
            <div className="aps-opening">
              <p className="aps-kicker" data-aps data-aps-name="kicker">
                <span className="aps-rein">{copy.openingKicker}</span>
              </p>
              <h1 className="aps-title" data-aps data-aps-name="title">
                <span className="aps-rein">{copy.openingTitle}</span>
              </h1>
            </div>

            <div className="aps-note">
              <p className="aps-note-number" data-aps data-aps-name="noteNumber">
                {copy.noteNumber}
              </p>
              <p className="aps-note-text" data-aps data-aps-name="noteText">
                {copy.noteText}
              </p>
            </div>

            <p className="aps-statement">
              {copy.statement.map((row, i) => (
                <span
                  key={row}
                  data-aps
                  data-aps-name={i === 0 ? "row1" : i === 1 ? "row2" : "row3"}
                >
                  {row}
                </span>
              ))}
            </p>

            <p className="aps-brand" data-aps data-aps-name="brand">
              <b>{copy.brandNote.split(" / ")[0]}</b> / {copy.brandNote.split(" / ")[1]}
            </p>

            <div className="aps-target">
              <div className="aps-target-word">
                <p className="aps-kicker" data-aps data-aps-name="kicker2">
                  {copy.targetKicker}
                </p>
                <h2 className="aps-title" data-aps data-aps-name="title2">
                  {copy.targetTitle}
                </h2>
              </div>
              <div className="aps-cta-wrap" data-aps data-aps-name="cta">
                <button
                  type="button"
                  className="aps-cta"
                  onClick={onOpenMap}
                  aria-label={copy.ctaLabel}
                >
                  <span className="aps-ring" aria-hidden>
                    <svg viewBox="0 0 132 132">
                      <defs>
                        <path
                          id={`aps-lane-${lane}`}
                          d="M 66,14 a 52,52 0 1,1 -0.1,0"
                          fill="none"
                        />
                      </defs>
                      <text>
                        <textPath
                          href={`#aps-lane-${lane}`}
                          startOffset="0"
                          textLength="326.7"
                          lengthAdjust="spacing"
                        >
                          {copy.ctaRing}
                        </textPath>
                      </text>
                    </svg>
                  </span>
                  <span className="aps-arrow" aria-hidden>
                    <ArrowRight strokeWidth={1.5} />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="aps-outro" aria-hidden />
      </div>

      <div className="aps-house">
        <footer>
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1fr_minmax(320px,1.15fr)_1fr]">
            <div className="flex flex-col items-center justify-center text-center">
              <p className="aps-label">Contact</p>
              <p
                className="aps-house-title text-center text-3xl sm:text-4xl"
                style={{ marginTop: "1.25rem", maxWidth: "none" }}
              >
                {copy.houseTitleBefore}
                <em className="aps-italic">{copy.houseTitleItalic}</em>
              </p>
              <p
                className="aps-house-text mx-auto text-center"
                style={{ marginTop: "1.5rem", maxWidth: "34rem" }}
              >
                {copy.houseText}
              </p>
            </div>

            <div className="flex flex-col items-center">
              <ParticleAgent
                state="idle"
                className="relative h-[420px] w-full sm:h-[500px] lg:h-[560px]"
              />
              <div className="mt-2 flex py-8 flex-col items-center gap-3 px-4 text-center">
                <button
                  type="button"
                  onClick={onOpenMap}
                  className="inline-flex items-center gap-2 rounded-full bg-saffron px-6 py-3 font-sans text-xs font-bold uppercase tracking-[0.18em] text-ink transition hover:bg-terracotta hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-offset-2 focus-visible:ring-offset-[#141312]"
                >
                  {copy.roomsCta}
                  <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
                </button>
                <span aria-hidden="true" className="h-px w-10 bg-[#c9a468]/60" />
                <p
                  dir="ltr"
                  className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[0.62rem] tracking-[0.08em] text-white/55"
                >
                  <span>© 2026 {copy.brand}</span>
                  <span aria-hidden="true" className="text-[#c9a468]/70">
                    ·
                  </span>
                  <a
                    href="https://elmachhoune.me"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/75 underline decoration-[#c9a468]/50 underline-offset-4 transition-colors hover:text-[#f3ebe0]"
                  >
                    elmachhoune.me
                  </a>
                </p>
                <p className="max-w-sm text-[0.7rem] leading-relaxed text-white/40">
                  {copy.disclaimer}
                </p>
              </div>
            </div>

            <div className="flex flex-col py-8 items-center justify-center gap-6 text-center">
              <div>
                <p className="aps-label">Email</p>
                <a
                  href="mailto:business.elmachhoune@gmail.com"
                  className="mt-4 inline-block font-sans text-sm tracking-[0.02em] text-[#f3ebe0] underline decoration-[#c9a468]/50 underline-offset-4 transition-colors hover:text-[#c9a468]"
                >
                  business.elmachhoune@gmail.com
                </a>
              </div>
              <div>
                <p className="aps-label">WhatsApp</p>
                <a
                  href={`https://wa.me/212649455082?text=Hi%20${encodeURIComponent(copy.brand)}%2C%20any%20recommendations%3F`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block font-sans text-sm tracking-[0.02em] text-[#f3ebe0] underline decoration-[#c9a468]/50 underline-offset-4 transition-colors hover:text-[#c9a468]"
                  dir="ltr"
                >
                  +212 649-455082
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>

      <div className="aps-grain-track" aria-hidden>
        <div className="aps-grain" ref={grain} />
      </div>
    </section>
  );
}

export default ArrivalPalaceScroll;
