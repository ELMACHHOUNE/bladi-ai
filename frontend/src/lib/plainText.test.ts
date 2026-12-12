import { describe, expect, it } from "vitest";

import { markdownToPlainText } from "@/lib/plainText";

describe("markdownToPlainText", () => {
  it("strips emphasis and inline code markers", () => {
    expect(markdownToPlainText("Visit the **Kasbah** and `Chellah` today.")).toBe(
      "Visit the Kasbah and Chellah today.",
    );
  });

  it("turns a GFM table into readable lines", () => {
    const markdown = [
      "| If you want | Go to | Why |",
      "| --- | --- | --- |",
      "| History | Kasbah of the Udayas | Blue-white alleys |",
      "| Quiet | Chellah | Storks on the walls |",
    ].join("\n");

    expect(markdownToPlainText(markdown)).toBe(
      [
        "If you want: History · Go to: Kasbah of the Udayas · Why: Blue-white alleys",
        "If you want: Quiet · Go to: Chellah · Why: Storks on the walls",
      ].join("\n"),
    );
  });

  it("converts headings, lists, links and blockquotes", () => {
    const markdown = [
      "# Rabat",
      "",
      "> A calm capital.",
      "",
      "- See the [Kasbah](https://example.com)",
      "1. Eat tagine",
    ].join("\n");

    expect(markdownToPlainText(markdown)).toBe(
      ["Rabat", "", "A calm capital.", "", "• See the Kasbah", "• Eat tagine"].join("\n"),
    );
  });
});
