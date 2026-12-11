// SPDX-License-Identifier: Apache-2.0
// The filter of the sidebar. Pure, so the browser and the tests run the same code.
import { normalize } from "./search-match";

/** What the filter reads from a sidebar entry: the names a reader may type, and the pages below it. */
export type FilterItem = {
  /** Every name the entry answers to: its title and its shorter sidebar name. */
  terms: readonly string[];
  children?: readonly FilterItem[];
};

/** An entry that is shown while a query is typed, with the pages below it that are shown too. */
export type Hit<T extends FilterItem> = {
  item: T;
  /** The entry matches the query itself. A parent kept only for a page below it does not. */
  matched: boolean;
  children: Hit<T>[];
};

/** The words of a query, normalized: case, diacritics and the common Arabic letter variants do not matter. */
export function queryWords(query: string): string[] {
  return normalize(query).split(/\s+/).filter(Boolean);
}

function matches(item: FilterItem, words: readonly string[]): boolean {
  const haystack = item.terms.map(normalize);
  return words.every((word) => haystack.some((term) => term.includes(word)));
}

type Tree<T extends FilterItem> = T & { children?: readonly T[] };

function hitsOf<T extends FilterItem>(
  items: readonly Tree<T>[],
  words: readonly string[],
): Hit<T>[] {
  const out: Hit<T>[] = [];
  for (const item of items) {
    // Only the pages below that match are kept, so a parent shows the part of its list that was
    // asked for. The parent stays when it matches itself, too.
    const children = hitsOf<T>((item.children ?? []) as readonly Tree<T>[], words);
    const matched = words.length === 0 || matches(item, words);
    if (matched || children.length > 0) out.push({ item, matched, children });
  }
  return out;
}

/**
 * The entries that stay for a query, in their own order. A page stays when every word of the query
 * is in one of its names; a parent also stays when a page below it does, and then lists only those.
 * An empty query keeps everything.
 */
export function filterItems<T extends FilterItem>(items: readonly T[], query: string): Hit<T>[] {
  return hitsOf<T>(items as readonly Tree<T>[], queryWords(query));
}

/** The first entry, in reading order, that matches the query itself: where Enter goes. */
export function firstMatch<T extends FilterItem>(hits: readonly Hit<T>[]): T | undefined {
  for (const hit of hits) {
    if (hit.matched) return hit.item;
    const inside = firstMatch(hit.children);
    if (inside) return inside;
  }
  return undefined;
}

/** A run of neighbouring entries that share a sub-heading, as the sidebar lists them. */
export type Run<T> = { category?: string; entries: T[] };

/**
 * Splits entries into runs by `category`: a new run starts where the category changes. The sidebar
 * draws a sub-heading for each run that has a category, and only for a run that still holds an
 * entry, so a filter that empties a category takes its heading away with it.
 */
export function runsOf<T>(
  entries: readonly T[],
  categoryOf: (entry: T) => string | undefined,
): Run<T>[] {
  const runs: Run<T>[] = [];
  for (const entry of entries) {
    const category = categoryOf(entry);
    const last = runs[runs.length - 1];
    if (last && last.category === category) last.entries.push(entry);
    else runs.push({ category, entries: [entry] });
  }
  return runs;
}
