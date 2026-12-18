// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import type { Code, Root } from "mdast";
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx";
import { visit } from "unist-util-visit";

import { FileList } from "../../app/_components/mdx/file-list";
import { PlannedList } from "../../app/_components/mdx/page-lists";
import { NAV_ICONS } from "../../app/_lib/nav-icons";
import { iconItem, iconOfItem } from "../../app/_lib/icon-items";
import { getPages, CATEGORIES, GROUPS, KINDS, STATUSES, type Page } from "../../app/_lib/content";
import { exampleFile, examplePath, EXAMPLES_ROOT } from "../../app/_lib/examples";
import { lightScopeCss } from "../../app/_lib/light-scope";
import { LOCALES, localePath, preferredLocale, switchLocalePath } from "../../app/_lib/locale";
import { pageToMarkdown } from "../../app/_lib/markdown";
import { parseBody, parseFenceMeta, type TemplateOptions } from "../../app/_lib/mdx";
import { siteMessages } from "../../app/_lib/messages";
import { getNav, getNeighbours, getReadingOrder } from "../../app/_lib/nav";
import { PLANNED, plannedItems } from "../../app/_lib/planned";
import { getInstallPlan } from "../../app/_lib/registry-files";
import { buildSearchIndex } from "../../app/_lib/search-index";
import { groupEntries, markWords, normalize, searchEntries } from "../../app/_lib/search-match";
import config from "../../next.config";
import { exampleIndex, exampleIndexAr, exampleItems } from "../../scripts/examples-sync";
import { registryEndpoints } from "../support/registry";
import { root, walk } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

type Registry = {
  items: {
    name: string;
    files?: { path: string; target: string }[];
    registryDependencies?: string[];
  }[];
};
const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8")) as Registry;

function jsxNodes(page: Page): MdxJsxFlowElement[] {
  const found: MdxJsxFlowElement[] = [];
  visit(page.tree, "mdxJsxFlowElement", (node) => void found.push(node));
  return found;
}

// The attributes two locales must share. A `title` is prose, so it may differ.
function attrs(node: MdxJsxFlowElement) {
  return node.attributes.flatMap((entry) => {
    if (
      entry.type !== "mdxJsxAttribute" ||
      entry.name === "title" ||
      entry.name === "group" ||
      entry.name === "option"
    )
      return [];
    const value = typeof entry.value === "string" ? entry.value : entry.value?.value;
    return [`${entry.name}=${JSON.stringify(value)}`];
  });
}

// What two pages of different locales must share: headings, code, and the components used.
function outline(page: Page) {
  const code: string[] = [];
  visit(page.tree as Root, "code", (node: Code) => {
    code.push(`${node.lang ?? ""}|${node.meta ?? ""}|${node.value}`);
  });
  return {
    headings: page.headings.map((heading) => `${heading.depth}:${heading.id}`),
    code,
    components: jsxNodes(page).map((node) => `${node.name} ${attrs(node).join(" ")}`),
  };
}

const exampleNames = () =>
  walk(EXAMPLES_ROOT)
    .filter((file) => file.endsWith(".tsx") && !file.endsWith(".ar.tsx"))
    .map((file) =>
      relative(EXAMPLES_ROOT, file)
        .replace(/\.tsx$/, "")
        .replaceAll("\\", "/"),
    );

const pageExamples = (page: Page) => [
  ...(page.example ? [page.example] : []),
  ...jsxNodes(page).flatMap((node) =>
    node.name === "ComponentPreview"
      ? node.attributes.flatMap((entry) =>
          entry.type === "mdxJsxAttribute" && entry.name === "name" ? [String(entry.value)] : [],
        )
      : [],
  ),
];

describe("content", () => {
  const en = getPages("en");
  const ar = getPages("ar");

  test("both locales have the same pages, and no Markdown page is left", () => {
    expect(ar.map((page) => page.path)).toEqual(en.map((page) => page.path));
    expect(en.length).toBeGreaterThan(0);
    for (const locale of LOCALES) {
      const left = walk(join(root, "content", locale)).filter((file) => !file.endsWith(".mdx"));
      expect(left).toEqual([]);
    }
  });

  // A stray character in one row turns the whole table into a paragraph of pipes.
  test("every PropsTable holds a table", () => {
    const broken = [...en, ...ar].filter((page) =>
      jsxNodes(page).some(
        (node) =>
          node.name === "PropsTable" &&
          !(node.children as { type: string }[]).some((child) => child.type === "table"),
      ),
    );
    expect(broken.map((page) => `${page.locale}${page.path}`)).toEqual([]);
  });

  for (const page of en) {
    const twin = ar.find((other) => other.path === page.path);
    test(`${page.path}: same structure in en and ar`, () => {
      expect(twin).toBeDefined();
      if (!twin) return;
      const a = outline(page);
      const b = outline(twin);
      expect(b.headings).toEqual(a.headings);
      expect(b.code).toEqual(a.code);
      expect(b.components).toEqual(a.components);
      for (const key of [
        "kind",
        "group",
        "order",
        "status",
        "item",
        "example",
        "related",
      ] as const) {
        expect(twin[key]).toEqual(page[key]);
      }
    });

    test(`${page.path}: frontmatter and heading order are valid`, () => {
      expect(GROUPS).toContain(page.group);
      expect(KINDS).toContain(page.kind);
      if (page.status) expect(STATUSES).toContain(page.status);
      if (page.kind === "component" && page.group === "components")
        expect(CATEGORIES).toContain(page.category!);
      // The template renders the only h1; the body starts at h2 and never skips a level.
      const depths = page.headings.map((heading) => heading.depth);
      expect(depths.every((depth) => depth >= 2)).toBe(true);
      depths.forEach((depth, i) => expect(depth - (depths[i - 1] ?? 1)).toBeLessThanOrEqual(1));
      for (const path of page.related) expect(en.map((entry) => entry.path)).toContain(path);
    });

    test(`${page.path}: item and examples refer to something that exists`, () => {
      if (page.item) expect(registry.items.map((item) => item.name)).toContain(page.item);
      for (const name of pageExamples(page)) expect(existsSync(examplePath(name))).toBe(true);
      if (page.kind === "component") {
        expect(page.item).toBeDefined();
        expect(page.example).toBeDefined();
        // A component page has the sections the template promises.
        const ids = page.headings.map((heading) => heading.id);
        for (const id of ["installation", "usage", "api", "accessibility", "rtl"]) {
          expect(ids).toContain(id);
        }
      }
    });
  }

  test("Arabic pages are Arabic, English pages carry no Arabic letters", () => {
    const arabic = /[\u0600-\u06FF]/;
    for (const page of en)
      expect(arabic.test(page.title + page.description + page.body)).toBe(false);
    for (const page of ar) expect(arabic.test(page.description)).toBe(true);
  });
});

describe("MDX pipeline", () => {
  const options: TemplateOptions = {
    locale: "en",
    kind: "doc",
    group: "introduction",
    related: [],
  };

  test("a fence's meta gives a title and the lines to mark", () => {
    expect(parseFenceMeta('title="app/layout.tsx" {2,4-5}')).toEqual({
      title: "app/layout.tsx",
      lines: [2, 4, 5],
    });
    expect(parseFenceMeta("title=components.json")).toEqual({
      title: "components.json",
      lines: [],
    });
    expect(parseFenceMeta(null)).toEqual({ lines: [] });
  });

  test("a heading takes its anchor from the comment and loses the comment", () => {
    const { headings } = parseBody(
      "## Usage {/* #usage */}\n\n### Deep {/* #deep */}\n",
      "x.mdx",
      options,
    );
    expect(headings).toEqual([
      { depth: 2, id: "usage", text: "Usage" },
      { depth: 3, id: "deep", text: "Deep" },
    ]);
  });

  test("a heading without an anchor, a duplicate and a second h1 fail the build", () => {
    expect(() => parseBody("## Usage\n", "x.mdx", options)).toThrow(/needs/);
    expect(() => parseBody("## A {/* #a */}\n\n## B {/* #a */}\n", "x.mdx", options)).toThrow(
      /duplicate/,
    );
    expect(() => parseBody("# Title\n", "x.mdx", options)).toThrow(/only h1/);
  });

  test("the template adds the install block and the related pages to a component page", () => {
    const tree = parseBody("## Usage {/* #usage */}\n", "x.mdx", {
      ...options,
      kind: "component",
      item: "icon",
      example: "icon/basic",
      related: ["/docs/foundation"],
    }).tree;
    const names: string[] = [];
    visit(tree, "mdxJsxFlowElement", (node) => void names.push(node.name ?? ""));
    expect(names).toEqual(["ComponentPreview", "InstallBlock", "Related"]);
  });
});

describe("Markdown export", () => {
  for (const locale of LOCALES) {
    for (const page of getPages(locale)) {
      test(`${locale}${page.path}: plain Markdown with no JSX left`, () => {
        const markdown = pageToMarkdown(page);
        expect(markdown.startsWith(`# ${page.title}`)).toBe(true);
        // Code samples may hold JSX; the prose around them must not.
        expect(markdown.replace(/```[\s\S]*?```/g, "")).not.toMatch(/<\/?[A-Z][A-Za-z]+/);
        expect(markdown).not.toContain("{/*");
        for (const heading of page.headings) expect(markdown).toContain(heading.text);
        for (const block of outline(page).code)
          expect(markdown).toContain(block.split("|").slice(2).join("|"));
      });
    }
  }

  test("a component page exports its example and its install command", () => {
    const icon = getPages("en").find((page) => page.path === "/docs/components/icon")!;
    const markdown = pageToMarkdown(icon);
    expect(markdown).toContain("bunx --bun shadcn@latest add @okui/icon");
    expect(markdown).toContain("components/okui/icon.tsx");
    expect(markdown).toContain('flip="never"');
  });
});

describe("navigation and search", () => {
  test("every page that is not below another has a sidebar icon, and every icon has a page", () => {
    const pages = getPages("en").filter(
      (page) => page.kind !== "home" && page.kind !== "app" && !page.parent,
    );
    const paths = pages.map((page) => page.path);
    expect(paths.filter((path) => !(path in NAV_ICONS))).toEqual([]);
    expect(Object.keys(NAV_ICONS).filter((path) => !paths.includes(path))).toEqual([]);
  });

  test("every category is one run in the sidebar, in the order of CATEGORIES", () => {
    // The sidebar draws a sub-heading for each run of neighbouring pages that share a category, so a
    // category whose pages are interleaved with another's would show up as two headings.
    for (const locale of LOCALES) {
      const components = getNav(locale).find((group) => group.id === "components")!;
      const seen: string[] = [];
      for (const entry of components.entries) {
        if (entry.type !== "page" || !entry.category) continue;
        if (seen[seen.length - 1] !== entry.category) seen.push(entry.category);
      }
      expect(seen.filter((category, index) => seen.indexOf(category) !== index)).toEqual([]);
      expect(seen).toEqual(CATEGORIES.filter((category) => seen.includes(category)));
      // None is empty, and each has a name in the page's language.
      expect(seen).toEqual([...CATEGORIES]);
      for (const category of CATEGORIES) {
        expect(siteMessages[locale].categories[category]).toBeTruthy();
      }
    }
  });

  test("a component page has an Arabic title in Arabic, and the code name still finds it", () => {
    const arabic = /[\u0600-\u06FF]/;
    for (const page of getPages("ar")) {
      if (page.kind !== "component" && page.path !== "/docs/patterns/chat") continue;
      expect(arabic.test(page.title), `${page.path} has an English title`).toBe(true);
    }
  });

  test("reading order follows the sidebar and has no gaps", () => {
    for (const locale of LOCALES) {
      const order = getReadingOrder(locale);
      expect(order.map((page) => page.path)).toEqual([
        "/docs",
        "/docs/installation",
        "/docs/installation/presets",
        "/docs/foundation",
        "/docs/themes",
        "/docs/themes/tokens",
        "/docs/foundation/shape",
        "/docs/foundation/icons",
        "/docs/foundation/shadows",
        "/docs/foundation/motion",
        "/docs/foundation/micro-interactions",
        "/docs/foundation/morph",
        "/docs/foundation/interaction",
        "/docs/foundation/sounds",
        "/docs/foundation/language",
        "/docs/foundation/accessibility",
        "/docs/changelog",
        "/docs/components",
        "/docs/components/button",
        "/docs/components/button/icon",
        "/docs/components/button/stateful",
        "/docs/components/button/group",
        "/docs/components/button/split",
        "/docs/components/button/float",
        "/docs/components/button/swap",
        "/docs/components/button/confirm",
        "/docs/components/button/hold",
        "/docs/components/button/slide",
        "/docs/components/button/doubt",
        "/docs/components/button/reveal",
        "/docs/components/button/toggle",
        "/docs/components/button/toolbar",
        "/docs/components/label",
        "/docs/components/field",
        "/docs/components/input",
        "/docs/components/input/text",
        "/docs/components/input/search",
        "/docs/components/input/expanding-search",
        "/docs/components/input/email",
        "/docs/components/input/suggestions",
        "/docs/components/input/url",
        "/docs/components/input/telephone",
        "/docs/components/input/number",
        "/docs/components/input/scrub",
        "/docs/components/input/password",
        "/docs/components/input/code",
        "/docs/components/input/date",
        "/docs/components/input/time",
        "/docs/components/input/group",
        "/docs/components/textarea",
        "/docs/components/textarea/trigger-menu",
        "/docs/components/textarea/mention-input",
        "/docs/components/select",
        "/docs/components/select/morph-select",
        "/docs/components/tag-input",
        "/docs/components/inline-edit",
        "/docs/components/rich-text-editor",
        "/docs/components/checkbox",
        "/docs/components/radio",
        "/docs/components/switch",
        "/docs/components/segmented",
        "/docs/components/slider",
        "/docs/components/rating",
        "/docs/components/color-picker",
        "/docs/components/image-cropper",
        "/docs/components/file-dropzone",
        "/docs/components/signature-pad",
        "/docs/components/calendar",
        "/docs/components/date-picker",
        "/docs/components/slot-picker",
        "/docs/components/menu",
        "/docs/components/command",
        "/docs/components/pagination",
        "/docs/components/breadcrumb",
        "/docs/components/tree",
        "/docs/components/separator",
        "/docs/components/scroll-area",
        "/docs/components/resizable",
        "/docs/components/collapsible",
        "/docs/components/accordion",
        "/docs/components/card",
        "/docs/components/carousel",
        "/docs/components/waterfall",
        "/docs/components/icon",
        "/docs/components/badge",
        "/docs/components/kbd",
        "/docs/components/code",
        "/docs/components/avatar",
        "/docs/components/marquee",
        "/docs/components/message",
        "/docs/components/message-scroller",
        "/docs/components/prompt-input",
        "/docs/components/markdown",
        "/docs/components/attachment",
        "/docs/components/suggestions",
        "/docs/components/model-picker",
        "/docs/components/marker",
        "/docs/components/trace",
        "/docs/components/reasoning",
        "/docs/components/tool",
        "/docs/components/terminal",
        "/docs/components/plan",
        "/docs/components/stack-trace",
        "/docs/components/confirmation",
        "/docs/components/question",
        "/docs/components/citation",
        "/docs/components/context",
        "/docs/components/voice",
        "/docs/components/voice-note",
        "/docs/components/agent-status",
        "/docs/components/activity",
        "/docs/components/diff-review",
        "/docs/components/table",
        "/docs/components/table/data-table",
        "/docs/components/table/data-grid",
        "/docs/components/table/tree",
        "/docs/components/table/async",
        "/docs/components/table/editable",
        "/docs/components/table/spreadsheet",
        "/docs/components/meter",
        "/docs/components/countdown",
        "/docs/components/timeline",
        "/docs/components/line-chart",
        "/docs/components/area-chart",
        "/docs/components/bar-chart",
        "/docs/components/pie-chart",
        "/docs/components/radar-chart",
        "/docs/components/radial-chart",
        "/docs/components/ring-chart",
        "/docs/components/sankey-chart",
        "/docs/components/gauge-chart",
        "/docs/components/funnel-chart",
        "/docs/components/heatmap-chart",
        "/docs/components/matrix-chart",
        "/docs/components/sunburst-chart",
        "/docs/components/choropleth-chart",
        "/docs/components/gantt-chart",
        "/docs/components/chart-utilities",
        "/docs/components/chart-utilities/x-axis",
        "/docs/components/chart-utilities/y-axis",
        "/docs/components/chart-utilities/grid",
        "/docs/components/chart-utilities/tooltip",
        "/docs/components/chart-utilities/legend",
        "/docs/components/chart-utilities/brush",
        "/docs/components/chart-utilities/reference-area",
        "/docs/components/chart-utilities/band",
        "/docs/components/chart-utilities/weekends",
        "/docs/components/chart-utilities/deadline",
        "/docs/components/chart-utilities/trend-line",
        "/docs/components/chart-utilities/projection-line",
        "/docs/components/chart-utilities/markers",
        "/docs/components/chart-utilities/callout",
        "/docs/components/chart-utilities/background",
        "/docs/components/chart-utilities/patterns",
        "/docs/components/chart-utilities/dither",
        "/docs/components/chart-utilities/use-chart",
        "/docs/components/chart-utilities/custom-indicator",
        "/docs/components/alert",
        "/docs/components/skeleton",
        "/docs/components/empty-state",
        "/docs/components/loader",
        "/docs/components/toast",
        "/docs/components/undo-toast",
        "/docs/components/announcement-bar",
        "/docs/components/tooltip",
        "/docs/components/popover",
        "/docs/components/dialog",
        "/docs/components/drawer",
        "/docs/components/float",
        "/docs/components/beam",
        "/docs/components/wave",
        "/docs/patterns",
        "/docs/patterns/chat",
      ]);
      // A page is followed by the pages listed below it, and the last of them by the next page.
      expect(getNeighbours(locale, "/docs/components/input").next?.path).toBe(
        "/docs/components/input/text",
      );
      expect(getNeighbours(locale, "/docs/components/input/group").next?.path).toBe(
        "/docs/components/textarea",
      );
      expect(getNeighbours(locale, "/docs").previous).toBeUndefined();
      expect(getNeighbours(locale, "/docs/installation").previous?.path).toBe("/docs");
      // Foundation is a hub: its sub-pages follow it in the order of the groups on its page.
      const foundationChain = [
        "/docs/foundation",
        "/docs/themes",
        "/docs/themes/tokens",
        "/docs/foundation/shape",
        "/docs/foundation/icons",
        "/docs/foundation/shadows",
        "/docs/foundation/motion",
        "/docs/foundation/micro-interactions",
        "/docs/foundation/morph",
        "/docs/foundation/interaction",
        "/docs/foundation/sounds",
        "/docs/foundation/language",
        "/docs/foundation/accessibility",
        "/docs/changelog",
        "/docs/components",
        "/docs/components/button",
      ];
      for (const [index, path] of foundationChain.slice(0, -1).entries()) {
        expect(getNeighbours(locale, path).next?.path).toBe(foundationChain[index + 1]);
      }
      expect(getNeighbours(locale, "/docs/components/wave").next?.path).toBe("/docs/patterns");
      expect(getNeighbours(locale, "/docs/patterns/chat").next).toBeUndefined();
    }
  });

  test("the sub-pages of Input are listed below it and have no entry of their own", () => {
    const components = getNav("en").find((group) => group.id === "components")!;
    const input = components.entries.find(
      (entry) => entry.type === "page" && entry.page.path === "/docs/components/input",
    );
    expect(input?.type === "page" && input.children.length).toBe(14);
    expect(
      components.entries.some(
        (entry) => entry.type === "page" && entry.page.path === "/docs/components/input/text",
      ),
    ).toBe(false);
  });

  test("the sub-pages of Button are listed below it in their own order", () => {
    const components = getNav("en").find((group) => group.id === "components")!;
    const button = components.entries.find(
      (entry) => entry.type === "page" && entry.page.path === "/docs/components/button",
    );
    const paths =
      button?.type === "page" &&
      button.children.map((child) => (child.type === "page" ? child.page.path : child.id));
    expect(paths).toEqual([
      "/docs/components/button/icon",
      "/docs/components/button/stateful",
      "/docs/components/button/group",
      "/docs/components/button/split",
      "/docs/components/button/float",
      "/docs/components/button/swap",
      "/docs/components/button/confirm",
      "/docs/components/button/hold",
      "/docs/components/button/slide",
      "/docs/components/button/doubt",
      "/docs/components/button/reveal",
      "/docs/components/button/toggle",
      "/docs/components/button/toolbar",
    ]);
  });

  test("every page of Foundation is listed below it, in the order of the groups on its page", () => {
    for (const locale of LOCALES) {
      const nav = getNav(locale);
      expect(nav.map((group) => group.id)).toEqual(["introduction", "components", "patterns"]);
      const foundation = nav
        .find((group) => group.id === "introduction")!
        .entries.find((entry) => entry.type === "page" && entry.page.path === "/docs/foundation");
      const children = foundation?.type === "page" ? foundation.children : [];
      expect(children.map((child) => (child.type === "page" ? child.page.path : child.id))).toEqual(
        [
          "/docs/themes",
          "/docs/themes/tokens",
          "/docs/foundation/shape",
          "/docs/foundation/icons",
          "/docs/foundation/shadows",
          "/docs/foundation/motion",
          "/docs/foundation/micro-interactions",
          "/docs/foundation/morph",
          "/docs/foundation/interaction",
          "/docs/foundation/sounds",
          "/docs/foundation/language",
          "/docs/foundation/accessibility",
        ],
      );
      // One flat list: nothing is nested a second level, so the sidebar reads as one column.
      expect(children.every((child) => child.type === "page" && child.children.length === 0)).toBe(
        true,
      );
    }
  });

  test("the Foundation page shows every page below it as a card, once, in sidebar order", () => {
    for (const locale of LOCALES) {
      const hub = getPages(locale).find((page) => page.path === "/docs/foundation")!;
      const shown: string[] = [];
      visit(hub.tree, "mdxJsxFlowElement", (node) => {
        if (node.name !== "ObjectCards") return;
        const to = node.attributes.find((a) => a.type === "mdxJsxAttribute" && a.name === "to");
        shown.push(...String(to && "value" in to ? to.value : "").split(","));
      });
      const children = getReadingOrder(locale)
        .filter((page) => page.parent === "/docs/foundation")
        .map((page) => page.path);
      expect(shown).toEqual(children);
    }
  });

  test("search puts a page named exactly like the query before pages that only contain it", () => {
    const index = buildSearchIndex("en");
    expect(searchEntries(index, "icon")[0]?.url).toBe("/en/docs/components/icon");
    expect(searchEntries(index, "button")[0]?.url).toBe("/en/docs/components/button");
  });

  test("the sidebar lists the planned components after the real ones, as entries without pages", () => {
    const components = getNav("en").find((group) => group.id === "components")!;
    const soon = components.entries.filter((entry) => entry.type === "soon");
    expect(soon.map((entry) => entry.label)).toEqual(PLANNED.map((item) => item.en));
    // The list is empty while nothing waits (Tooltip was the last of the first stage): then the
    // sidebar has only pages, and no entry without one.
    expect(PLANNED).toHaveLength(0);
    expect(soon).toHaveLength(0);
    expect(components.entries.at(-1)?.type).toBe("page");
  });

  for (const locale of LOCALES) {
    test(`${locale}: the search index covers every page and every heading`, () => {
      const index = buildSearchIndex(locale);
      const urls = index.map((entry) => entry.url);
      expect(new Set(urls).size).toBe(urls.length);
      for (const page of getPages(locale)) {
        const url = localePath(locale, page.path);
        expect(urls).toContain(url);
        for (const heading of page.headings) expect(urls).toContain(`${url}#${heading.id}`);
      }
      expect(index.length).toBe(
        getPages(locale).reduce((n, page) => n + 1 + page.headings.length, 0),
      );
    });
  }

  test("search finds pages by title and headings by text, in both languages", () => {
    const en = buildSearchIndex("en");
    expect(searchEntries(en, "icon")[0]?.url).toBe("/en/docs/components/icon");
    expect(searchEntries(en, "installation")[0]?.url).toBe("/en/docs/installation");
    expect(searchEntries(en, "control sizes")[0]?.url).toBe("/en/docs/foundation/shape#sizes");
    expect(searchEntries(en, "zzzz")).toEqual([]);
    expect(searchEntries(en, "   ")).toEqual([]);
    const ar = buildSearchIndex("ar");
    expect(searchEntries(ar, "الايقونة")[0]?.url).toBe("/ar/docs/components/icon");
    expect(searchEntries(ar, "التثبيت")[0]?.url).toBe("/ar/docs/installation");
    expect(normalize("إِيقُونَة")).toBe(normalize("ايقونه"));
  });
});

describe("install instructions", () => {
  const pages = getPages("en").filter((page) => page.item);

  test("every item with a page is in the registry", () => {
    expect(pages.length).toBeGreaterThan(0);
  });

  for (const page of pages) {
    test(`${page.item}: the Manual file list matches registry.json`, () => {
      const item = page.item!;
      const plan = getInstallPlan(item);
      // The item and the registry items it depends on, in install order.
      const expected: string[] = [];
      // The item of one icon is built, not listed in registry.json.
      const find = (name: string) => {
        const icon = iconOfItem(name);
        return icon ? iconItem(icon) : registry.items.find((candidate) => candidate.name === name)!;
      };
      const collect = (name: string) => {
        const entry = find(name);
        for (const dependency of entry.registryDependencies ?? [])
          collect(dependency.replace("@okui/", ""));
        if (!expected.includes(name)) expected.push(name);
      };
      collect(item);
      expect(plan.items).toEqual(expected);
      const files = expected.flatMap((name) => find(name).files ?? []);
      // A helper two items ship is listed once.
      expect(plan.files.map((file) => file.target)).toEqual([
        ...new Set(files.map((file) => file.target)),
      ]);
      for (const file of plan.files) {
        const source = readFileSync(join(root, file.source), "utf8");
        expect(file.lines).toBe(source.replace(/\n$/, "").split("\n").length);
        expect(file.target).not.toContain("components/ui/");
      }
      for (const locale of LOCALES) {
        const html = renderToStaticMarkup(FileList({ item, locale }));
        // The icon modules are one row: their folder once, then each file by name.
        for (const file of plan.files) {
          if (!iconOfItem(file.item)) expect(html).toContain(file.target);
          else {
            expect(html).toContain("lib/okui/icons/");
            expect(html).toContain(`>${file.target.split("/").at(-1)}<`);
          }
        }
      }
    });
  }

  test("a built item agrees with the line counts, when the registry was built", () => {
    const built = join(root, "public", "r", "icon.json");
    if (!existsSync(built)) return;
    const json = JSON.parse(readFileSync(built, "utf8")) as {
      files: { content: string; target: string }[];
    };
    const plan = getInstallPlan("icon").files.filter((file) => file.item === "icon");
    expect(plan.map((file) => file.lines)).toEqual(
      json.files.map((file) => file.content.replace(/\n$/, "").split("\n").length),
    );
  });

  // The list is empty now. The mechanism stays for the next stage, so it is checked with a list
  // of its own, and the empty list is checked to render nothing at all.
  test("a planned component has a title in each language", () => {
    const list = [{ id: "popover", en: "Popover", ar: "النافذة المنبثقة" }];
    expect(plannedItems("en", list)).toEqual([{ id: "popover", title: "Popover" }]);
    expect(plannedItems("ar", list)).toEqual([{ id: "popover", title: "النافذة المنبثقة" }]);
  });

  test("with nothing planned, the list, the sidebar and the Markdown export render nothing", () => {
    expect(PLANNED).toHaveLength(0);
    for (const locale of LOCALES) {
      expect(renderToStaticMarkup(PlannedList({ locale }))).toBe("");
      const index = getPages(locale).find((page) => page.path === "/docs/components")!;
      expect(pageToMarkdown(index)).not.toContain(siteMessages[locale].comingSoon);
      expect(index.headings.map((heading) => heading.text)).not.toContain(
        siteMessages[locale].comingSoon,
      );
    }
  });
});

describe("examples", () => {
  test("every example is shown by a page, and every shown example exists", () => {
    const used = new Set(getPages("en").flatMap(pageExamples));
    expect([...used].sort()).toEqual(exampleNames().sort());
  });

  test("each item's indexes list exactly its examples: run `bun run examples:sync` if this fails", () => {
    for (const [item, { names, twins }] of Object.entries(exampleItems())) {
      const index = readFileSync(join(EXAMPLES_ROOT, item, "index.ts"), "utf8");
      expect(index).toBe(exampleIndex(names));
      const arabic = readFileSync(join(EXAMPLES_ROOT, item, "index.ar.ts"), "utf8");
      expect(arabic).toBe(exampleIndexAr(names, twins));
    }
  });

  test("an Arabic twin has an English example, is written in Arabic, and is what the Arabic page runs", () => {
    for (const [item, { names, twins }] of Object.entries(exampleItems())) {
      for (const twin of twins) {
        expect({ item, twin, english: names.includes(twin) }).toEqual({
          item,
          twin,
          english: true,
        });
        const name = `${item}/${twin}`;
        expect(exampleFile(name, "ar")).toBe(`${name}.ar.tsx`);
        expect(exampleFile(name, "en")).toBe(`${name}.tsx`);
        expect(readFileSync(join(EXAMPLES_ROOT, `${name}.ar.tsx`), "utf8")).toMatch(
          /[\u0600-\u06FF]/,
        );
      }
    }
  });

  test("an example without a twin is the same file in both languages", () => {
    expect(exampleFile("foundation/tokens", "ar")).toBe("foundation/tokens.tsx");
  });

  test("only the lazy loader imports examples, so a page route never carries them", () => {
    const importers = walk(join(root, "app"))
      .filter((file) => /\.tsx?$/.test(file))
      .filter((file) =>
        /(import|from)\s*\(?\s*[`"'][^`"']*content\/examples/.test(readFileSync(file, "utf8")),
      )
      .map((file) => relative(root, file));
    expect(importers).toEqual(["app/_components/mdx/lazy-example.tsx"]);
  });

  test("every example typechecks", async () => {
    const proc = Bun.spawn(
      ["bun", "--bun", "tsc", "--noEmit", "-p", "content/examples/tsconfig.json"],
      {
        cwd: root,
        stdout: "pipe",
        stderr: "pipe",
      },
    );
    const output = await new Response(proc.stdout).text();
    expect(output).toBe("");
    expect(await proc.exited).toBe(0);
  }, 60_000);
});

describe("locale routing", () => {
  test("Arabic only when clearly preferred", () => {
    expect(preferredLocale(undefined)).toBe("en");
    expect(preferredLocale("")).toBe("en");
    expect(preferredLocale("en-US,en;q=0.9")).toBe("en");
    expect(preferredLocale("ar")).toBe("ar");
    expect(preferredLocale("ar-SA,ar;q=0.9,en-US;q=0.8,en;q=0.7")).toBe("ar");
    expect(preferredLocale("en-US,en;q=0.9,ar;q=0.8")).toBe("en");
    expect(preferredLocale("ar, en")).toBe("en");
    expect(preferredLocale("fr-FR,fr;q=0.9")).toBe("en");
    expect(preferredLocale("*")).toBe("en");
    expect(preferredLocale("ar;q=0")).toBe("en");
  });

  test("paths", () => {
    expect(localePath("ar", "/")).toBe("/ar");
    expect(localePath("en", "/docs/components/icon")).toBe("/en/docs/components/icon");
    expect(localePath("en", "https://example.com")).toBe("https://example.com");
    expect(localePath("en", "/r/icon.json")).toBe("/r/icon.json");
    expect(switchLocalePath("/en", "ar")).toBe("/ar");
    expect(switchLocalePath("/en/docs/components/icon", "ar")).toBe("/ar/docs/components/icon");
    expect(switchLocalePath("/ar/docs/themes", "en")).toBe("/en/docs/themes");
  });

  test("both locales have the same site message keys, and no empty strings", () => {
    expect(Object.keys(siteMessages.ar).sort()).toEqual(Object.keys(siteMessages.en).sort());
    for (const locale of LOCALES) {
      for (const value of Object.values(siteMessages[locale])) expect(value).not.toBe("");
    }
  });
});

describe("registry endpoints", () => {
  test("the endpoint list is registry.json plus one file per item", () => {
    expect(registryEndpoints().map((endpoint) => endpoint.path)).toEqual([
      "/r/registry.json",
      ...registry.items.map((item) => `/r/${item.name}.json`),
    ]);
  });

  test("shadcn build writes exactly those files", async () => {
    const out = mkdtempSync(join(tmpdir(), "okui-r-"));
    try {
      const proc = Bun.spawn(["bun", "--bun", "shadcn", "build", "-o", out], {
        cwd: root,
        stdout: "ignore",
        stderr: "pipe",
      });
      expect(await proc.exited).toBe(0);
      expect(readdirSync(out).sort()).toEqual(
        registryEndpoints()
          .map((e) => e.file)
          .sort(),
      );
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  }, 60_000);

  test("/r is served with CORS and a short cache", async () => {
    const rules = (await config.headers?.()) ?? [];
    const rule = rules.find((entry) => entry.source.startsWith("/r/"));
    const headers = Object.fromEntries((rule?.headers ?? []).map((h) => [h.key, h.value]));
    expect(headers["Access-Control-Allow-Origin"]).toBe("*");
    expect(headers["Cache-Control"]).toMatch(/max-age=\d+/);
  });
});

describe("site source", () => {
  test("no physical-direction classes or properties in app/ and content/examples", () => {
    const files = [...walk(join(root, "app")), ...walk(join(root, "content", "examples"))].filter(
      (file) => /\.(tsx?|css)$/.test(file),
    );
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(findPhysical(readFileSync(file, "utf8"), file), relative(root, file)).toEqual([]);
    }
  });

  test(".light is derived from the :root block of the shipped theme", () => {
    const css = lightScopeCss();
    expect(css.startsWith(".light{")).toBe(true);
    expect(css).toContain("--background: oklch(0.98 0 0)");
    expect(css).not.toContain("--ok-");
  });
});

describe("sidebar names of the pages below another page", () => {
  const labels = (locale: "en" | "ar", parent: string) => {
    const find = (entries: ReturnType<typeof getNav>[number]["entries"]): string[] | undefined => {
      for (const entry of entries) {
        if (entry.type !== "page") continue;
        if (entry.page.path === parent) {
          return entry.children.map((child) => (child.type === "page" ? child.label : child.id));
        }
        const inner = find(entry.children);
        if (inner) return inner;
      }
      return undefined;
    };
    return getNav(locale).flatMap((group) => find(group.entries) ?? []);
  };

  test("Button lists Icon, Stateful, Group, Split, Float, Swap, Confirm, Hold, Slide, Doubt, Reveal, Toggle and Toolbar, in that order", () => {
    expect(labels("en", "/docs/components/button")).toEqual([
      "Icon",
      "Stateful",
      "Group",
      "Split",
      "Float",
      "Swap",
      "Confirm",
      "Hold",
      "Slide",
      "Doubt",
      "Reveal",
      "Toggle",
      "Toolbar",
    ]);
    expect(labels("ar", "/docs/components/button")).toHaveLength(13);
  });

  test("Input lists its types without repeating the word input", () => {
    expect(labels("en", "/docs/components/input")).toEqual([
      "Text",
      "Search",
      "Expanding",
      "Email",
      "Suggestions",
      "URL",
      "Phone",
      "Number",
      "Scrub",
      "Password",
      "Code",
      "Date",
      "Time",
      "Group",
    ]);
  });

  test("the page keeps its full title as the heading", () => {
    const group = getPages("en").find((page) => page.path === "/docs/components/button/group");
    expect(group?.title).toBe("Button Group");
    expect(group?.nav).toBe("Group");
  });

  test("search results carry the part of the site they belong to, in the page's language", () => {
    for (const locale of LOCALES) {
      const m = siteMessages[locale];
      const index = buildSearchIndex(locale);
      const group = (path: string) =>
        index.find((entry) => entry.url === localePath(locale, path))?.group;
      expect(group("/docs/components/button")).toBe(m.sections.components);
      expect(group("/docs/foundation/shape")).toBe(m.sections.foundation);
      expect(group("/docs/themes")).toBe(m.sections.themes);
      expect(group("/docs/installation")).toBe(m.sections.installation);
      expect(group("/docs/patterns")).toBe(m.sections.patterns);
      expect(group("/docs")).toBe(m.sections.docs);
      expect(group("/colors")).toBe(m.sections.colors);
      expect(group("/icons")).toBe(m.sections.icons);
      expect(group("/create")).toBe(m.sections.create);
      expect(Object.keys(m.sections)).toEqual(Object.keys(siteMessages.en.sections));
    }
  });

  test("grouped results keep the best first, cap a page's headings and drop a repeated title", () => {
    const en = buildSearchIndex("en");
    const groups = groupEntries(searchEntries(en, "dialog", 60));
    expect(groups.length).toBeGreaterThan(0);
    expect(groups.map((group) => group.label)).toEqual([
      ...new Set(groups.map((group) => group.label)),
    ]);
    const perPage = new Map<string, number>();
    for (const entry of groups.flatMap((group) => group.entries)) {
      if (!entry.heading) continue;
      const page = entry.url.split("#")[0]!;
      perPage.set(page, (perPage.get(page) ?? 0) + 1);
      expect(perPage.get(page)!).toBeLessThanOrEqual(2);
    }
    const dialog = groupEntries(
      [
        { title: "Dialog", url: "/en/d", group: "Components" },
        { title: "Dialog", heading: "Dialog", url: "/en/d#dialog", group: "Components" },
        { title: "Dialog", heading: "Sizes", url: "/en/d#sizes", group: "Components" },
      ],
      2,
    );
    expect(dialog).toHaveLength(1);
    expect(dialog[0]!.entries.map((entry) => entry.url)).toEqual(["/en/d", "/en/d#sizes"]);
  });

  test("markWords marks each word where it is written out, in both languages", () => {
    const text = (query: string, from: string) =>
      markWords(from, query)
        .filter((piece) => piece.match)
        .map((piece) => piece.text);
    expect(text("control sizes", "Control sizes")).toEqual(["Control", "sizes"]);
    expect(text("size control", "Control and sizes")).toEqual(["Control", "size"]);
    // Letters that only appear in order are not a match.
    expect(text("icon", "Documentation")).toEqual([]);
    expect(text("الايقونة", "الأيقونة")).toEqual(["الأيقونة"]);
    expect(
      markWords("Button", "")
        .map((piece) => piece.text)
        .join(""),
    ).toBe("Button");
    expect(markWords("Button", "zzz")).toEqual([{ text: "Button", match: false }]);
  });
});
