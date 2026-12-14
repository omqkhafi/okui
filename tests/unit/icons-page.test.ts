// SPDX-License-Identifier: Apache-2.0
import { beforeAll, describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, rmSync, mkdtempSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { getPage } from "../../app/_lib/content";
import { iconGroupName, iconImports, iconItemName } from "../../app/_lib/icon-items";
import { readIconSet } from "../../app/_lib/icon-set";
import {
  DEFAULT_VIEW,
  filterSet,
  readView,
  reactCode,
  searchTexts,
  svgCode,
  viewQuery,
  type IconsView,
} from "../../app/_lib/icons-view";
import { llmsLocale } from "../../app/_lib/llms";
import { pageToMarkdown } from "../../app/_lib/markdown";
import { siteMessages } from "../../app/_lib/messages";
import { siteRoutes } from "../../app/_lib/routes";
import { buildSearchIndex } from "../../app/_lib/search-index";
import { buildIconRegistry, iconRegistryItems } from "../../scripts/icons-registry";

const root = join(import.meta.dir, "../..");
const set = readIconSet();
const names = Object.keys(set.icons);
const subcategories = set.categories.flatMap((category) => category.subcategories);
const registry: { items: { name: string; files?: { target?: string }[] }[] } = JSON.parse(
  readFileSync(join(root, "registry.json"), "utf8"),
);

describe("the registry items of the icons", () => {
  let items: Awaited<ReturnType<typeof iconRegistryItems>>;
  beforeAll(async () => {
    items = await iconRegistryItems();
  });
  const byName = () => new Map(items.map((item) => [item.name, item]));

  test("there is one for every icon and one for every subcategory", () => {
    expect(items).toHaveLength(names.length + subcategories.length);
    for (const name of names) {
      expect(
        byName()
          .get(iconItemName(name))
          ?.files.map((file) => file.target),
      ).toEqual([`lib/okui/icons/${name}.ts`]);
    }
    for (const sub of subcategories) {
      expect(
        byName()
          .get(iconGroupName(sub.id))
          ?.files.map((file) => file.target),
      ).toEqual(sub.icons.map((name) => `lib/okui/icons/${name}.ts`));
    }
  });

  test("every icon is in exactly one subcategory", () => {
    const listed = subcategories.flatMap((sub) => sub.icons);
    expect(listed.toSorted()).toEqual(names.toSorted());
  });

  test("no name is used twice, by them or by the rest of the registry", () => {
    const all = [...registry.items, ...items].map((item) => item.name);
    expect(new Set(all).size).toBe(all.length);
  });

  test("no item of registry.json takes their prefixes, which the build and the sync own", () => {
    const taken = registry.items.filter((item) => /^icons?-/.test(item.name));
    expect(taken.map((item) => item.name)).toEqual([]);
  });

  test("no file of theirs is installed where another item's file goes", () => {
    const theirs = new Set(items.flatMap((item) => item.files.map((file) => file.target)));
    expect(theirs.size).toBe(names.length);
    const others = registry.items.flatMap((item) => item.files ?? []).map((file) => file.target);
    expect(others.filter((target) => target && theirs.has(target))).toEqual([]);
  });

  test("an icon's module is the committed one, so installing it twice changes nothing", () => {
    const dir = join(root, "registry/okui/lib/icons");
    const committed = readdirSync(dir).filter((file) => file.endsWith(".ts"));
    expect(committed.length).toBeGreaterThan(0);
    for (const file of committed) {
      const item = byName().get(iconItemName(file.slice(0, -3)));
      expect(item?.files[0]?.content).toBe(readFileSync(join(dir, file), "utf8"));
    }
  });

  test("each depends on the component, and its modules import no other icon", () => {
    for (const item of items) {
      expect(item.registryDependencies).toEqual(["@okui/icon"]);
      for (const file of item.files) expect(iconImports(file.content)).toEqual([]);
    }
  });

  test("the build adds them to the index and removes the ones that are gone", async () => {
    const out = mkdtempSync(join(tmpdir(), "okui-icons-test-"));
    try {
      writeFileSync(join(out, "registry.json"), JSON.stringify({ items: [{ name: "button" }] }));
      writeFileSync(join(out, "icon-gone.json"), "{}");
      writeFileSync(join(out, "button.json"), "{}");
      expect(await buildIconRegistry(out)).toBe(items.length);
      expect(existsSync(join(out, "icon-gone.json"))).toBe(false);
      expect(existsSync(join(out, "button.json"))).toBe(true);
      expect(existsSync(join(out, "icon-home.json"))).toBe(true);
      const index: { items: { name: string; files?: object[] }[] } = JSON.parse(
        readFileSync(join(out, "registry.json"), "utf8"),
      );
      expect(index.items).toHaveLength(items.length + 1);
      expect(index.items.find((item) => item.name === "icon-home")?.files?.[0]).not.toHaveProperty(
        "content",
      );
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });
});

describe("search", () => {
  const texts = searchTexts(set.icons);
  const found = (query: string, category = "") =>
    filterSet(set.categories, texts, query, category).flatMap((entry) =>
      entry.subcategories.flatMap((sub) => sub.icons),
    );

  test("an empty query keeps the whole set, in its order", () => {
    expect(found("")).toEqual(subcategories.flatMap((sub) => sub.icons));
  });

  test("by name, spaced or hyphenated, in any case", () => {
    expect(found("arrow-left")).toContain("arrow-left");
    expect(found("Arrow LEFT")).toContain("arrow-left");
    expect(found("Arrow LEFT")).not.toContain("home");
  });

  test("by English and Arabic tags, with or without the Arabic article", () => {
    const [name, icon] = Object.entries(set.icons).find(([key]) => key === "trash")!;
    expect(found(icon.tags.en[0]!)).toContain(name);
    for (const tag of icon.tags.ar) expect(found(tag)).toContain(name);
    expect(found("سلة")).toContain("trash");
    expect(found("السلة")).toContain("trash");
  });

  test("every word must match, and nothing is found for a word no icon has", () => {
    expect(found("arrow qqqq")).toEqual([]);
  });

  test("a category narrows the result", () => {
    const [first] = set.categories;
    const own = first!.subcategories.flatMap((sub) => sub.icons);
    expect(found("", first!.id)).toEqual(own);
    expect(found("", "no-such-category")).toEqual([]);
  });

  test("a chosen category also lists its related icons, last and without an item", () => {
    const sector = set.categories.find((entry) => entry.related)!;
    const own = sector.subcategories.flatMap((sub) => sub.icons);
    const groups = filterSet(set.categories, texts, "", sector.id)[0]!.subcategories;
    expect(groups.at(-1)).toMatchObject({ related: true, icons: sector.related!.icons });
    expect(found("", sector.id)).toEqual([...own, ...sector.related!.icons]);
    expect(found("apple", sector.id)).toContain("apple");
    // In the whole set each icon is shown once, where it is listed.
    expect(filterSet(set.categories, texts, "").flatMap((entry) => entry.subcategories)).toEqual(
      subcategories,
    );
  });

  test("a related icon is one of the set, listed in another category, once", () => {
    const names = new Set(Object.keys(set.icons));
    for (const { subcategories: groups, related } of set.categories) {
      if (!related) continue;
      const own = new Set(groups.flatMap((sub) => sub.icons));
      expect(related.icons.filter((name) => !names.has(name) || own.has(name))).toEqual([]);
      expect(new Set(related.icons).size).toBe(related.icons.length);
    }
  });
});

describe("the choices in the address", () => {
  const chosen: IconsView = {
    query: "سلة",
    category: "arrows",
    family: "sharp",
    variant: "bulk",
    size: 40,
    stroke: 2,
    color: "#dc2626",
    secondary: "#f59e0b",
    icon: "tag",
  };

  test("the defaults make no query, and every choice comes back from its query", () => {
    expect(viewQuery(DEFAULT_VIEW)).toBe("");
    expect(readView("")).toEqual(DEFAULT_VIEW);
    expect(readView(viewQuery(chosen))).toEqual(chosen);
  });

  test("what is not valid is the default, and numbers are held in range", () => {
    const view = readView("?shape=round&style=x&size=900&stroke=abc&color=red&icon=../a");
    expect(view).toEqual({ ...DEFAULT_VIEW, size: 48 });
  });
});

describe("the code and the file", () => {
  test("the React names only what is not the default", () => {
    expect(reactCode("home-add", DEFAULT_VIEW, 24)).toBe(
      [
        'import { Icon } from "@/components/okui/icon";',
        'import { HomeAddIcon } from "@/lib/okui/icons/home-add";',
        "",
        "<Icon icon={HomeAddIcon} size={24} />",
      ].join("\n"),
    );
    const code = reactCode(
      "tag",
      { ...DEFAULT_VIEW, variant: "duotone", color: "#2563eb", secondary: "#f59e0b" },
      48,
    );
    for (const prop of ['variant="duotone"', 'color="#2563eb"', 'secondaryColor="#f59e0b"']) {
      expect(code).toContain(prop);
    }
    expect(reactCode("tag", { ...DEFAULT_VIEW, secondary: "#f59e0b" }, 24)).not.toContain(
      "secondaryColor",
    );
  });

  test("the SVG keeps currentColor until a color is chosen", () => {
    const icon = set.icons.tag!;
    const plain = svgCode("tag", icon, DEFAULT_VIEW, 48);
    expect(plain).toStartWith("<svg");
    expect(plain).toContain('width="48"');
    expect(plain).toContain("currentColor");
    const red = svgCode("tag", icon, { ...DEFAULT_VIEW, color: "#dc2626" }, 48);
    expect(red).not.toContain("currentColor");
    expect(red).toContain("#dc2626");
  });

  test("a second color takes the place of the faded tone", () => {
    const view = {
      ...DEFAULT_VIEW,
      variant: "duotone" as const,
      color: "#2563eb",
      secondary: "#f59e0b",
    };
    const svg = svgCode("tag", set.icons.tag!, view, 24);
    expect(svg).toContain('color="#f59e0b"');
    expect(svg).toContain('<svg color="#2563eb"');
    expect(svg).not.toContain("opacity=");
  });
});

describe("Icons is a page the site lists", () => {
  test("both languages have it as an app page, and Foundation says how to install", () => {
    for (const locale of ["en", "ar"] as const) {
      const page = getPage(locale, ["icons"])!;
      expect(page.kind).toBe("app");
      expect(page.path).toBe("/icons");
      expect(siteRoutes(locale).map((route) => route.path)).toContain(`/${locale}/icons`);
      expect(buildSearchIndex(locale).map((entry) => entry.url)).toContain(`/${locale}/icons`);
      expect(llmsLocale(locale)).toContain(`/${locale}/icons.md`);
      expect(pageToMarkdown(page)).toContain("/docs/foundation/icons");
      // The Markdown twin of the guide has the install command of every group, so a reader without
      // the script can install from it.
      const markdown = pageToMarkdown(getPage(locale, ["docs", "foundation", "icons"])!);
      for (const sub of subcategories) {
        expect(markdown).toContain(`@okui/${iconGroupName(sub.id)}`);
      }
    }
  });

  test("both languages have every message, with the same slots", () => {
    const entries = (value: unknown, path = ""): [string, string][] =>
      typeof value === "object" && value !== null
        ? Object.entries(value).flatMap(([key, child]) => entries(child, `${path}.${key}`))
        : [[path, String(value)]];
    const slots = (locale: "en" | "ar") =>
      entries(siteMessages[locale].iconsPage).map(([path, text]) => [
        path,
        [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).toSorted(),
      ]);
    expect(slots("ar")).toEqual(slots("en"));
  });
});
