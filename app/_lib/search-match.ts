// SPDX-License-Identifier: Apache-2.0
// Matching for the search palette. Pure, so the browser and the tests run the same code.
export type SearchEntry = {
  /** Title of the page the entry belongs to. */
  title: string;
  /** The heading inside the page; absent for the page itself. */
  heading?: string;
  /** Site path with the locale and the anchor. */
  url: string;
  /** Sidebar group label. */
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
