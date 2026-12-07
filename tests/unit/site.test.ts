// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import type { Token } from "marked";

import { ItemList } from "../../app/_components/page-view";
import { PREVIEWS } from "../../app/_components/previews";
import { getPages, splitFence, splitHeading, type Page } from "../../app/_lib/content";
import { lightScopeCss } from "../../app/_lib/light-scope";
import { LOCALES, localePath, preferredLocale, switchLocalePath } from "../../app/_lib/locale";
import { siteMessages } from "../../app/_lib/messages";
import config from "../../next.config";
import { registryEndpoints } from "../support/registry";
import { root, walk } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8")) as {
  items: { name: string }[];
};

function outline(page: Page) {
  const headings: string[] = [];
  const code: string[] = [];
  for (const token of page.tokens as Token[]) {
    if (token.type === "heading") {
      const { id } = splitHeading(token.text);
      headings.push(`${token.depth}:${id ?? ""}`);
    }
    if (token.type === "code") {
      const { lang, title } = splitFence(token.lang);
      code.push(`${lang}|${title ?? ""}|${token.text}`);
    }
  }
  return { headings, code };
}

describe("content", () => {
  const en = getPages("en");
  const ar = getPages("ar");

  test("both locales have the same pages", () => {
    expect(ar.map((page) => page.path)).toEqual(en.map((page) => page.path));
    expect(en.length).toBeGreaterThan(0);
  });

  for (const page of en) {
    const twin = ar.find((other) => other.path === page.path);
    test(`${page.path}: same structure in en and ar`, () => {
      expect(twin).toBeDefined();
      if (!twin) return;
      const a = outline(page);
      const b = outline(twin);
      expect(b.headings).toEqual(a.headings);
      expect(b.headings.length).toBe(a.headings.length);
      expect(b.code).toEqual(a.code);
      expect(twin.kind).toBe(page.kind);
      expect(twin.item).toBe(page.item);
      expect(twin.preview).toBe(page.preview);
      expect(twin.soon.length).toBe(page.soon.length);
    });

    test(`${page.path}: clean heading order`, () => {
      const depths = outline(page).headings.map((heading) => Number(heading.split(":")[0]));
      // The template renders the only h1; the body starts at h2 and never skips a level.
      expect(depths.every((depth) => depth >= 2)).toBe(true);
      depths.forEach((depth, i) => expect(depth - (depths[i - 1] ?? 1)).toBeLessThanOrEqual(1));
      expect(outline(page).headings.every((heading) => !heading.endsWith(":"))).toBe(true);
    });

    test(`${page.path}: item and preview refer to something that exists`, () => {
      if (page.item) expect(registry.items.map((item) => item.name)).toContain(page.item);
      if (page.preview) expect(Object.keys(PREVIEWS)).toContain(page.preview);
      if (page.kind === "component") expect(page.item).toBeDefined();
    });
  }

  test("Arabic pages are Arabic, English pages carry no Arabic letters", () => {
    const arabic = /[؀-ۿ]/;
    for (const page of en) expect(arabic.test(page.title + page.description)).toBe(false);
    for (const page of ar) expect(arabic.test(page.description)).toBe(true);
  });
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
    expect(localePath("en", "/components/icon")).toBe("/en/components/icon");
    expect(localePath("en", "https://example.com")).toBe("https://example.com");
    expect(localePath("en", "/r/icon.json")).toBe("/r/icon.json");
    expect(switchLocalePath("/en", "ar")).toBe("/ar");
    expect(switchLocalePath("/en/components/icon", "ar")).toBe("/ar/components/icon");
    expect(switchLocalePath("/ar/themes", "en")).toBe("/en/themes");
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
  test("no physical-direction classes or properties in app/", () => {
    const files = walk(join(root, "app")).filter((file) => /\.(tsx?|css)$/.test(file));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(findPhysical(readFileSync(file, "utf8"), file), relative(root, file)).toEqual([]);
    }
  });

  test("an empty list shows its empty state", () => {
    const html = renderToStaticMarkup(ItemList({ items: [], empty: "Nothing here yet." }));
    expect(html).toContain("Nothing here yet.");
    expect(html).not.toContain("<ul");
  });

  test(".light is derived from the :root block of the shipped theme", () => {
    const css = lightScopeCss();
    expect(css.startsWith(".light{")).toBe(true);
    expect(css).toContain("--background: oklch(1 0 0)");
    expect(css).not.toContain("--ok-");
  });
});
