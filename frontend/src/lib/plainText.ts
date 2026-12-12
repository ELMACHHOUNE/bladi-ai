const TABLE_SEPARATOR = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/;

function cleanInline(value: string): string {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cleanInline(cell));
}

/**
 * Turn a markdown answer into readable plain text. The 3D scene paints its
 * answers on a canvas texture and the guide also speaks them aloud, so raw
 * `|` table pipes and `**` emphasis markers would otherwise be shown/read
 * literally. Chat bubbles still use proper markdown rendering.
 */
export function markdownToPlainText(markdown: string): string {
  if (!markdown) return "";

  const source = markdown
    .replace(/\r\n?/g, "\n")
    .replace(/```[^\n]*\n([\s\S]*?)```/g, (_, body: string) => body);

  const lines = source.split("\n");
  const output: string[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index] ?? "";
    const line = raw.trim();

    if (!line) {
      output.push("");
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      continue;
    }

    if (line.includes("|") && index + 1 < lines.length) {
      const next = (lines[index + 1] ?? "").trim();
      if (TABLE_SEPARATOR.test(next)) {
        const header = splitTableRow(line);
        index += 2;

        while (index < lines.length) {
          const rowLine = (lines[index] ?? "").trim();
          if (!rowLine.includes("|")) break;
          index += 1;
          const cells = splitTableRow(rowLine);
          const parts = cells
            .map((cell, cellIndex) => {
              if (!cell) return "";
              const label = header[cellIndex];
              return label ? `${label}: ${cell}` : cell;
            })
            .filter(Boolean);
          if (parts.length) output.push(parts.join(" · "));
        }

        index -= 1;
        continue;
      }
    }

    if (line.includes("|") && line.startsWith("|")) {
      const cells = splitTableRow(line).filter(Boolean);
      if (cells.length) {
        output.push(cells.join(" · "));
        continue;
      }
    }

    let cleaned = line
      .replace(/^#{1,6}\s+/, "")
      .replace(/^>\s?/, "")
      .replace(/^[-*+]\s+/, "• ")
      .replace(/^\d+[.)]\s+/, "• ");

    cleaned = cleanInline(cleaned);
    if (cleaned) output.push(cleaned);
  }

  return output
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
