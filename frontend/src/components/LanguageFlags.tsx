import type { ReactNode } from "react";

import type { Language } from "@/types";

function Flag({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="block size-4 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10"
    >
      <svg viewBox="0 0 24 24" className="size-full">
        {children}
      </svg>
    </span>
  );
}

function UnitedKingdomFlag() {
  return (
    <Flag>
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0 24 24M24 0 0 24" stroke="#ffffff" strokeWidth="5" />
      <path d="M0 0 24 24M24 0 0 24" stroke="#c8102e" strokeWidth="2.4" />
      <path d="M12 0v24M0 12h24" stroke="#ffffff" strokeWidth="8" />
      <path d="M12 0v24M0 12h24" stroke="#c8102e" strokeWidth="4.6" />
    </Flag>
  );
}

function FranceFlag() {
  return (
    <Flag>
      <rect width="8" height="24" fill="#002395" />
      <rect x="8" width="8" height="24" fill="#ffffff" />
      <rect x="16" width="8" height="24" fill="#ed2939" />
    </Flag>
  );
}

function SaudiArabiaFlag() {
  return (
    <Flag>
      <rect width="24" height="24" fill="#006c35" />
      <path
        d="M5 9h14M6.5 12h11"
        stroke="#ffffff"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M4.5 16.5h15M8 19h8"
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </Flag>
  );
}

function MoroccoFlag() {
  return (
    <Flag>
      <rect width="24" height="24" fill="#c1272d" />
      <path
        d="M12 4.8 16.23 17.82 5.15 9.78H18.85L7.77 17.82Z"
        fill="none"
        stroke="#006233"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </Flag>
  );
}

const flags: Record<Language, () => React.JSX.Element> = {
  en: UnitedKingdomFlag,
  fr: FranceFlag,
  ar: SaudiArabiaFlag,
  darija: MoroccoFlag,
};

export function LanguageFlag({ language }: { language: Language }) {
  const Component = flags[language];
  return <Component />;
}
