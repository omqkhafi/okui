// SPDX-License-Identifier: Apache-2.0
// Content negotiation for the Markdown twins: whether an Accept header asks for Markdown rather
// than the page.

type MediaRange = { type: string; q: number; order: number };

function parseAccept(header: string): MediaRange[] {
  return header.split(",").flatMap((part, order) => {
    const [type = "", ...params] = part.trim().split(";");
    if (!type.trim()) return [];
    const q = params.map((p) => /^\s*q\s*=\s*([\d.]+)\s*$/i.exec(p)?.[1]).find(Boolean);
    const value = q === undefined ? 1 : Number(q);
    return Number.isFinite(value) ? [{ type: type.trim().toLowerCase(), q: value, order }] : [];
  });
}

// Markdown only when it is named: `*/*` is what a browser, curl or a crawler sends, and each of
// them wants the page. A client that names text/markdown gets it unless it ranks text/html
// above it, and when the two tie the one listed first wins.
export function prefersMarkdown(accept: string | null | undefined): boolean {
  // Most requests never name it; skip the parse for them.
  if (!accept?.toLowerCase().includes("text/markdown")) return false;
  const ranges = parseAccept(accept ?? "");
  const markdown = ranges.find((range) => range.type === "text/markdown");
  if (!markdown || markdown.q <= 0) return false;
  const html = ranges.find((range) => range.type === "text/html");
  if (!html || html.q <= 0) return true;
  return markdown.q > html.q || (markdown.q === html.q && markdown.order < html.order);
}
