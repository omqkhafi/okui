// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import { LOCALES } from "../../app/_lib/locale";
import { getNav, type NavEntry } from "../../app/_lib/nav";
import {
  filterItems,
  firstMatch,
  queryWords,
  runsOf,
  type FilterItem,
  type Hit,
} from "../../app/_lib/nav-filter";
import { siteMessages } from "../../app/_lib/messages";

type Item = FilterItem & { id: string; category?: string; children?: Item[] };

const item = (id: string, terms: string[], children: Item[] = [], category?: string): Item => ({
  id,
  terms,
  children,
  category,
});

const tree: Item[] = [
  item("overview", ["Overview"]),
  item(
    "button",
    ["Button", "Button"],
    [
      item("button-icon", ["Icon button", "Icon"]),
      item("button-stateful", ["Stateful button", "Stateful"]),
    ],
    "actions",
  ),
  item("toggle", ["Toggle"], [], "actions"),
  item("input", ["Input"], [item("input-search", ["Search input", "Search"])], "forms"),
  item("icon", ["Icon"], [], "display"),
];

// The ids that stay, with the ids of the pages below them, as a nested outline.
function outline(hits: Hit<Item>[]): unknown[] {
  return hits.map((hit) =>
    hit.children.length > 0 ? [hit.item.id, outline(hit.children)] : hit.item.id,
  );
}

describe("filterItems", () => {
  test("an empty or blank query keeps everything", () => {
    expect(outline(filterItems(tree, ""))).toEqual(outline(filterItems(tree, "   ")));
    const all = filterItems(tree, "");
    expect(all.map((hit) => hit.item.id)).toEqual(tree.map((entry) => entry.id));
    expect(all[1]!.children).toHaveLength(2);
  });

  test("matches the title and the shorter sidebar name, ignoring case", () => {
    expect(outline(filterItems(tree, "TOGGLE"))).toEqual(["toggle"]);
    // "Stateful" is both a title word and the nav name; "button-stateful" stays under its parent.
    expect(outline(filterItems(tree, "stateful"))).toEqual([["button", ["button-stateful"]]]);
  });

  test("a parent stays for a page below it that matches, with only the matching pages", () => {
    const hits = filterItems(tree, "icon");
    expect(outline(hits)).toEqual([["button", ["button-icon"]], "icon"]);
    expect(hits[0]!.matched).toBe(false);
    expect(hits[0]!.children[0]!.matched).toBe(true);
    expect(hits[1]!.matched).toBe(true);
  });

  test("a parent that matches itself keeps only the pages below it that match too", () => {
    const hits = filterItems(tree, "button");
    // The two pages below are "Icon button" and "Stateful button": both have the word.
    expect(outline(hits)).toEqual([["button", ["button-icon", "button-stateful"]]]);
    expect(hits[0]!.matched).toBe(true);
    expect(outline(filterItems(tree, "input"))).toEqual([["input", ["input-search"]]]);
  });

  test("every word has to be found, in any order and in any name", () => {
    expect(outline(filterItems(tree, "button icon"))).toEqual([["button", ["button-icon"]]]);
    expect(outline(filterItems(tree, "icon button"))).toEqual([["button", ["button-icon"]]]);
    expect(filterItems(tree, "icon zzz")).toEqual([]);
  });

  test("finds nothing for a query that is in no name", () => {
    expect(filterItems(tree, "zzz")).toEqual([]);
  });

  test("ignores diacritics and Arabic letter variants", () => {
    const arabic: Item[] = [
      item("button", ["الأزرار", "الزر"]),
      item("select", ["قائمة الاختيار"]),
      item("morph", ["المتحوِّل"]),
    ];
    expect(outline(filterItems(arabic, "ازرار"))).toEqual(["button"]);
    expect(outline(filterItems(arabic, "الأزرار"))).toEqual(["button"]);
    expect(outline(filterItems(arabic, "المتحول"))).toEqual(["morph"]);
    expect(outline(filterItems(arabic, "المتحوِّل"))).toEqual(["morph"]);
    const latin: Item[] = [item("cafe", ["Café"])];
    expect(outline(filterItems(latin, "cafe"))).toEqual(["cafe"]);
    expect(outline(filterItems(latin, "CAFÉ"))).toEqual(["cafe"]);
  });

  test("the words of a query are normalized and split on any space", () => {
    expect(queryWords("  Icon   BUTTON ")).toEqual(["icon", "button"]);
    expect(queryWords("")).toEqual([]);
  });
});

describe("firstMatch", () => {
  test("is the first page that matches itself, in reading order, below a parent too", () => {
    expect(firstMatch(filterItems(tree, "icon"))?.id).toBe("button-icon");
    expect(firstMatch(filterItems(tree, "toggle"))?.id).toBe("toggle");
    expect(firstMatch(filterItems(tree, "button"))?.id).toBe("button");
  });

  test("is nothing when nothing matches", () => {
    expect(firstMatch(filterItems(tree, "zzz"))).toBeUndefined();
  });
});

describe("runsOf", () => {
  test("starts a run where the category changes", () => {
    const runs = runsOf(tree, (entry) => entry.category);
    expect(runs.map((run) => [run.category, run.entries.map((entry) => entry.id)])).toEqual([
      [undefined, ["overview"]],
      ["actions", ["button", "toggle"]],
      ["forms", ["input"]],
      ["display", ["icon"]],
    ]);
  });

  test("a category the filter emptied has no run, so no heading", () => {
    const kept = filterItems(tree, "toggle").map((hit) => hit.item);
    expect(runsOf(kept, (entry) => entry.category).map((run) => run.category)).toEqual(["actions"]);
    expect(runsOf([], () => undefined)).toEqual([]);
  });
});

// The filter runs on the sidebar's own data, in both languages.
describe("the real navigation", () => {
  const terms = (entry: Extract<NavEntry, { type: "page" }>) => [entry.page.title, entry.label];
  const toItem = (entry: NavEntry): Item =>
    entry.type === "page"
      ? {
          id: entry.page.path,
          terms: terms(entry),
          children: entry.children.map(toItem),
          category: entry.category,
        }
      : { id: entry.id, terms: [entry.label] };

  test.each(LOCALES)("%s: every page is found by its own sidebar name", (locale) => {
    const entries = getNav(locale).flatMap((group) => group.entries.map(toItem));
    const walk = (items: Item[]): Item[] =>
      items.flatMap((entry) => [entry, ...walk(entry.children ?? [])]);
    for (const entry of walk(entries)) {
      const hits = filterItems(entries, entry.terms[entry.terms.length - 1]!);
      const found = (list: Hit<Item>[]): boolean =>
        list.some((hit) => (hit.matched && hit.item.id === entry.id) || found(hit.children));
      expect(found(hits)).toBe(true);
    }
  });

  test("a query reaches a page below another in the English sidebar", () => {
    const entries = getNav("en").flatMap((group) => group.entries.map(toItem));
    const hits = filterItems(entries, "stateful");
    expect(firstMatch(hits)?.id).toBe("/docs/components/button/stateful");
    const top = hits[0]!;
    expect(top.item.id).toBe("/docs/components/button");
    expect(top.matched).toBe(false);
  });

  test("the strings for the filter exist in both languages", () => {
    for (const locale of LOCALES) {
      const m = siteMessages[locale];
      for (const key of ["filterLabel", "filterPlaceholder", "filterEmpty"] as const) {
        expect(m[key].length).toBeGreaterThan(0);
      }
    }
    expect(siteMessages.ar.filterLabel).not.toBe(siteMessages.en.filterLabel);
  });
});
