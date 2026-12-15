// SPDX-License-Identifier: Apache-2.0
// Matching for the search palette. Pure, so the browser and the tests run the same code.
import { matchSearchText, type MatchSegment } from "@/lib/okui/search";

export type SearchEntry = {
  /** Title of the page the entry belongs to. */
  title: string;
  /** The heading inside the page; absent for the page itself. */
  heading?: string;
  /** Site path with the locale and the anchor. */
  url: string;
  /** The part of the site the page belongs to (Components, Foundation, ...): the label results are grouped under. */
  group: string;
  /** Extra words that should find the page, such as its description. */
  keywords?: string;
};

// Case, Arabic diacritics and the common letter variants should not decide whether a page is found.
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[̀-ͯ]/g, "");
}

function score(entry: SearchEntry, words: string[]): number {
  const title = normalize(entry.title);
  const heading = normalize(entry.heading ?? "");
  const keywords = normalize(entry.keywords ?? "");
  let total = 0;
  for (const word of words) {
    const inHeading = entry.heading ? heading.includes(word) : false;
    const inTitle = title.includes(word);
    if (!inTitle && !inHeading && !keywords.includes(word)) return 0;
    total += entry.heading ? (inHeading ? 4 : inTitle ? 1 : 0.5) : inTitle ? 8 : 0.5;
    if ((entry.heading ? heading : title).startsWith(word)) total += 2;
  }
  // A page named exactly what was typed comes before pages whose titles only contain it.
  if (!entry.heading && title === words.join(" ")) total += 4;
  return total;
}

/** Entries that contain every word of the query, best first. */
export function searchEntries(entries: SearchEntry[], query: string, limit = 12): SearchEntry[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return entries
    .map((entry, order) => ({ entry, order, value: score(entry, words) }))
    .filter((hit) => hit.value > 0)
    .sort((a, b) => b.value - a.value || a.order - b.order)
    .slice(0, limit)
    .map((hit) => hit.entry);
}

export type SearchGroup = { label: string; entries: SearchEntry[] };

/**
 * Results listed under the part of the site they belong to, the parts in the order their best
 * result comes. A page can match through many headings (a long page has dozens of "Sizes"), so only
 * the first few of each page are kept, and one that repeats its page's title is left out.
 */
export function groupEntries(entries: SearchEntry[], headingsPerPage = 2): SearchGroup[] {
  const seen = new Map<string, number>();
  const pages = new Set(entries.filter((entry) => !entry.heading).map((entry) => entry.url));
  const groups: SearchGroup[] = [];
  for (const entry of entries) {
    const page = entry.url.split("#")[0]!;
    if (entry.heading) {
      // A heading that only repeats the title of a page that is listed itself says nothing more.
      if (pages.has(page) && normalize(entry.heading) === normalize(entry.title)) continue;
      const count = seen.get(page) ?? 0;
      if (count >= headingsPerPage) continue;
      seen.set(page, count + 1);
    }
    let group = groups.find((item) => item.label === entry.group);
    if (!group) groups.push((group = { label: entry.group, entries: [] }));
    group.entries.push(entry);
  }
  return groups;
}

/**
 * `text` in pieces, marking where each word of the query is, the way `searchEntries` finds it: a
 * word counts where it is written out whole, ignoring case, accents and the Arabic spellings that
 * differ only by a diacritic or a hamza. Letters that merely appear in order are not marked.
 */
export function markWords(text: string, query: string): MatchSegment[] {
  const ranges: { start: number; end: number }[] = [];
  for (const word of query.split(/\s+/).filter(Boolean)) {
    const pieces = matchSearchText(text, word);
    if (pieces.filter((piece) => piece.match).length !== 1) continue;
    let at = 0;
    for (const piece of pieces) {
      if (piece.match) ranges.push({ start: at, end: at + piece.text.length });
      at += piece.text.length;
    }
  }
  ranges.sort((a, b) => a.start - b.start);
  const merged: typeof ranges = [];
  for (const range of ranges) {
    const last = merged.at(-1);
    if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  const segments: MatchSegment[] = [];
  let cursor = 0;
  for (const range of merged) {
    if (range.start > cursor)
      segments.push({ text: text.slice(cursor, range.start), match: false });
    segments.push({ text: text.slice(range.start, range.end), match: true });
    cursor = range.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), match: false });
  return segments.length ? segments : [{ text, match: false }];
}
