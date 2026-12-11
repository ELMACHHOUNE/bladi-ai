import { useEffect, useMemo } from "react";
import * as THREE from "three";

interface TextTextureOptions {
  text: string;
  rtl?: boolean;
  color?: string;
  fontSize?: number;
  fontWeight?: number;
  width?: number;
  padding?: number;
  maxLines?: number;
  align?: "left" | "center" | "right";
  fontFamily?: string;
  lineHeight?: number;
}

export interface TextTexture {
  texture: THREE.CanvasTexture;
  aspect: number;
}

const DEFAULT_FAMILY = '"Plus Jakarta Sans Variable", "Amiri", system-ui, sans-serif';

function wrapLines(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
) {
  const paragraphs = text.split(/\n+/);
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }

    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (context.measureText(candidate).width <= maxWidth || !line) {
        line = candidate;
      } else {
        lines.push(line);
        line = word;
      }
      if (lines.length >= maxLines) break;
    }
    if (line) lines.push(line);
    if (lines.length >= maxLines) break;
  }

  return lines.slice(0, maxLines);
}

/**
 * Renders text through a 2D canvas so Arabic is shaped and joined correctly.
 * drei's extruded text lacks proper Arabic glyph shaping, while the browser
 * canvas uses the platform text engine.
 */
export function useTextTexture({
  text,
  rtl = false,
  color = "#fbf3e4",
  fontSize = 34,
  fontWeight = 600,
  width = 512,
  padding = 24,
  maxLines = 8,
  align = "left",
  fontFamily = DEFAULT_FAMILY,
  lineHeight = 1.35,
}: TextTextureOptions): TextTexture {
  const result = useMemo(() => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    const maxWidth = width - padding * 2;

    if (!context) {
      canvas.width = width;
      canvas.height = width;
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return { texture, aspect: 1 };
    }

    context.font = font;
    const lines = wrapLines(context, text, maxWidth, maxLines);
    const lineHeightPx = fontSize * lineHeight;
    const height = Math.max(
      Math.round(padding * 2 + lineHeightPx * Math.max(lines.length, 1)),
      Math.round(width * 0.18),
    );

    const scale = 2;
    canvas.width = width * scale;
    canvas.height = height * scale;
    context.scale(scale, scale);

    context.clearRect(0, 0, width, height);
    context.font = font;
    context.textBaseline = "top";
    context.direction = rtl ? "rtl" : "ltr";
    context.textAlign = rtl ? "right" : align;
    context.fillStyle = color;

    const x = align === "center" ? width / 2 : rtl || align === "right" ? width - padding : padding;

    lines.forEach((line, index) => {
      context.fillText(line, x, padding + index * lineHeightPx);
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;

    return { texture, aspect: width / height };
  }, [
    align,
    color,
    fontFamily,
    fontSize,
    fontWeight,
    lineHeight,
    maxLines,
    padding,
    rtl,
    text,
    width,
  ]);

  useEffect(() => {
    return () => {
      result.texture.dispose();
    };
  }, [result]);

  return result;
}
