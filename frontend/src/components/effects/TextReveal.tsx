import type { CSSProperties, ReactNode } from "react";

interface TextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  as?: "span" | "h1" | "h2" | "p";
}

export function TextReveal({
  text,
  className,
  delay = 0,
  as: Tag = "span",
}: TextRevealProps) {
  const words = text.split(" ");

  return (
    <Tag className={className}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <span
            className="text-reveal__word inline-block"
            style={{ "--reveal-delay": `${delay + index * 0.055}s` } as CSSProperties}
          >
            {word}
            {index < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}

export function FadeIn({
  children,
  delay = 0,
  className,
  y = 12,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <div
      className={className ? `fade-in ${className}` : "fade-in"}
      style={{ "--fade-delay": `${delay}s`, "--fade-y": `${y}px` } as CSSProperties}
    >
      {children}
    </div>
  );
}
