// SPDX-License-Identifier: Apache-2.0
// The AEO layer against the production server, with Playwright's request API and no browser: the
// Markdown twins (by suffix and by Accept), the redirect the proxy still does, the link and
// JSON-LD tags of the HTML, llms.txt and its links, robots.txt and the sitemap.
import { expect, test, type APIRequestContext } from "@playwright/test";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";

import { getPage, type Page } from "../../app/_lib/content";
import { alternateLanguages, routeOf, siteRoutes } from "../../app/_lib/routes";
import { CRAWLERS } from "../../app/_lib/crawlers";
import { pageJsonLd } from "../../app/_lib/jsonld";
import { LOCALES } from "../../app/_lib/locale";
import { llmsFull, llmsFullPath, llmsIndex, llmsLocale, llmsPath } from "../../app/_lib/llms";
import { pageToMarkdown } from "../../app/_lib/markdown";
import { SITE_URL } from "../../app/_lib/site";
import { textOf } from "../../app/_lib/text";
import { checkLlmsFormat, forbiddenIn, llmsLinks } from "../support/aeo";

// The built site answers on the test server's origin; the files name the real one.
const local = (url: string) => url.replace(SITE_URL, "");
const MARKDOWN = "text/markdown; charset=utf-8";

const decode = (text: string) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'");
const squash = (text: string) =>
  decode(text.replace(/<[^>]+>/g, ""))
    .replace(/\s+/g, " ")
    .trim();

// Every <link> of the head, as an attribute map, with names in lower case.
function links(html: string): Record<string, string>[] {
  return [...html.matchAll(/<link\b([^>]*)>/gi)].map((tag) =>
    Object.fromEntries(
      [...tag[1]!.matchAll(/([\w-]+)="([^"]*)"/g)].map((a) => [a[1]!.toLowerCase(), decode(a[2]!)]),
    ),
  );
}

function jsonLd(html: string): { "@graph": { "@type": string }[] }[] {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
    (block) => JSON.parse(block[1]!),
  );
}

// Removes the live examples (the preview stages) from the HTML: a heading inside one, such as a
// Card's title, belongs to the example and not to the page's outline.
function withoutPreviews(html: string): string {
  let result = html;
  for (;;) {
    const marker = result.indexOf('data-testid="preview"');
    if (marker < 0) return result;
    const start = result.lastIndexOf("<div", marker);
    let depth = 0;
    let end = result.length;
    for (const tag of result.slice(start).matchAll(/<(\/?)div\b/g)) {
      depth += tag[1] ? -1 : 1;
      if (depth === 0) {
        end = start + tag.index + "</div>".length;
        break;
      }
    }
    result = result.slice(0, start) + result.slice(end);
  }
}

// The headings of the part of the page that comes from its Markdown: the article of a docs page.
// The home page draws no Markdown text, so its twin has no headings below the title.
function htmlHeadings(html: string, page: Page): [number, string][] {
  if (page.kind === "home") return [];
  // An app page (Create, Colors, Icons) draws its own interface and not the Markdown body: its twin and
  // its search entry carry the words, and the page carries the title, which must be the same.
  if (page.kind === "app") {
    const title = /<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(withoutPreviews(html))?.[1];
    expect(title, `${page.locale}${page.path} has its title`).toBeDefined();
    return [[1, squash(title!)]];
  }
  const region = /<article class="docs-content">[\s\S]*<\/article>/.exec(
    withoutPreviews(html),
  )?.[0];
  expect(region, `${page.locale}${page.path} has its content region`).toBeDefined();
  return [...region!.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map(
    (match): [number, string] => [Number(match[1]), squash(match[2]!)],
  );
}

function markdownHeadings(markdown: string): [number, string][] {
  const found: [number, string][] = [];
  visit(unified().use(remarkParse).parse(markdown), "heading", (node) => {
    found.push([node.depth, textOf(node).replace(/\s+/g, " ").trim()]);
  });
  return found;
}

const get = (request: APIRequestContext, url: string, headers?: Record<string, string>) =>
  request.get(url, { headers, maxRedirects: 0 });

test.describe("Markdown twins", () => {
  for (const route of siteRoutes()) {
    const { page } = route;
    const label = `${page.locale}${page.path === "/" ? "" : page.path}`;

    test(`${label}: the twin by suffix is the page's Markdown`, async ({ request }) => {
      const response = await get(request, route.twinPath);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toBe(MARKDOWN);
      expect(await response.text()).toBe(`${pageToMarkdown(page)}\n`);
    });

    test(`${label}: Accept: text/markdown on the page URL returns the same body, with Vary`, async ({
      request,
    }) => {
      const byAccept = await get(request, route.path, { Accept: "text/markdown" });
      expect(byAccept.status()).toBe(200);
      expect(byAccept.headers()["content-type"]).toBe(MARKDOWN);
      expect(byAccept.headers().vary?.toLowerCase()).toContain("accept");
      const bySuffix = await get(request, route.twinPath);
      expect(await byAccept.text()).toBe(await bySuffix.text());
    });

    test(`${label}: the twin has the same headings as the rendered page`, async ({ request }) => {
      const html = await (await get(request, route.path)).text();
      const twin = await (await get(request, route.twinPath)).text();
      const fromTwin = markdownHeadings(twin);
      // The home page's title is its hero, not the Markdown title.
      const expected =
        page.kind === "home"
          ? fromTwin.filter(([depth]) => depth > 1)
          : page.kind === "app"
            ? fromTwin.slice(0, 1)
            : fromTwin;
      expect(htmlHeadings(html, page)).toEqual(expected);
    });
  }

  test("a browser, curl and a crawler still get the page", async ({ request }) => {
    for (const accept of [
      "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "*/*",
      "text/html, text/markdown;q=0.5",
    ]) {
      const response = await get(request, "/en/docs/installation", { Accept: accept });
      expect(response.headers()["content-type"], accept).toContain("text/html");
    }
    const none = await request.get("/en/docs/installation", { headers: { Accept: "" } });
    expect(none.headers()["content-type"]).toContain("text/html");
  });

  test("a twin that does not exist is a 404", async ({ request }) => {
    expect((await get(request, "/en/does-not-exist.md")).status()).toBe(404);
    expect((await get(request, "/fr/installation.md")).status()).toBe(404);
  });

  test("the locale redirect still works, with or without Accept", async ({ request }) => {
    const ar = await get(request, "/docs/components/button", { "Accept-Language": "ar,en;q=0.5" });
    expect(ar.status()).toBe(307);
    expect(ar.headers().location).toBe("/ar/docs/components/button");
    const en = await get(request, "/docs/components/button", { Accept: "text/markdown" });
    expect(en.status()).toBe(307);
    expect(en.headers().location).toBe("/en/docs/components/button");
    const root = await get(request, "/", { "Accept-Language": "ar" });
    expect(root.headers().location).toMatch(/\/ar$/);
  });

  test("a path with an extension still skips the proxy: no locale is added to it", async ({
    request,
  }) => {
    for (const path of ["/llms.txt", "/robots.txt", "/sitemap.xml", "/r/registry.json"]) {
      expect((await get(request, path)).status(), path).toBe(200);
    }
    // No locale and an extension: nothing redirects it, so it is simply not a page.
    expect((await get(request, "/docs/installation.md")).status()).toBe(404);
  });
});

test.describe("HTML head and structured data", () => {
  for (const route of siteRoutes()) {
    const { page } = route;
    const label = `${page.locale}${page.path === "/" ? "" : page.path}`;

    test(`${label}: links to its twin, its canonical URL and both languages`, async ({
      request,
    }) => {
      const html = await (await get(request, route.path)).text();
      const tags = links(html);
      const alternates = tags.filter((tag) => tag.rel === "alternate");
      expect(alternates.find((tag) => tag.type === "text/markdown")?.href).toBe(route.twinUrl);
      expect(tags.find((tag) => tag.rel === "canonical")?.href).toBe(route.url);
      const hreflang = Object.fromEntries(
        alternates.filter((tag) => tag.hreflang).map((tag) => [tag.hreflang, tag.href]),
      );
      expect(hreflang).toEqual(alternateLanguages(page));
      const meta = /<meta name="description" content="([^"]*)"/.exec(html)?.[1];
      expect(decode(meta ?? "")).toBe(page.description);
    });

    test(`${label}: its JSON-LD parses, has the types of its kind and is what the content gives`, async ({
      request,
    }) => {
      const html = await (await get(request, route.path)).text();
      const blocks = jsonLd(html);
      expect(blocks).toHaveLength(1);
      expect(blocks[0]).toEqual(JSON.parse(JSON.stringify(pageJsonLd(page))));
      const types = blocks[0]!["@graph"].map((node) => node["@type"]);
      if (page.kind === "home") expect(types).toEqual(["WebSite", "Organization"]);
      else {
        expect(types).toContain("BreadcrumbList");
        expect(types).toContain("TechArticle");
        expect(types.includes("FAQPage")).toBe(page.faq.length > 0);
      }
      // The FAQ questions in the data are headings the page shows.
      for (const item of page.faq) expect(html).toContain(`id="${item.id}"`);
    });
  }

  test("every alternate exists, and the other language links back", async ({ request }) => {
    for (const route of siteRoutes()) {
      const other = getPage(route.locale === "en" ? "ar" : "en", route.page.slug)!;
      const response = await get(request, local(routeOf(other).url));
      expect(response.status(), routeOf(other).url).toBe(200);
      const back = links(await response.text()).find(
        (tag) => tag.rel === "alternate" && tag.hreflang === route.locale,
      );
      expect(back?.href, `${routeOf(other).url} links back`).toBe(route.url);
    }
  });
});

test.describe("llms.txt", () => {
  const files = [
    { path: "/llms.txt", expected: llmsIndex() },
    ...LOCALES.map((locale) => ({ path: llmsPath(locale), expected: llmsLocale(locale) })),
  ];

  for (const { path, expected } of files) {
    test(`${path}: is served as text, follows the format and every link resolves`, async ({
      request,
    }) => {
      const response = await get(request, path);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("text/plain");
      const text = await response.text();
      expect(text).toBe(expected);
      expect(checkLlmsFormat(text)).toEqual([]);
      await Promise.all(
        [...new Set(llmsLinks(text))].map(async (url) => {
          const target = await get(request, local(url));
          expect(target.status(), url).toBe(200);
          if (url.endsWith(".md")) expect(target.headers()["content-type"], url).toBe(MARKDOWN);
        }),
      );
    });
  }

  for (const { path, expected } of [
    { path: "/llms-full.txt", expected: llmsFull() },
    ...LOCALES.map((locale) => ({ path: llmsFullPath(locale), expected: llmsFull(locale) })),
  ]) {
    test(`${path}: holds the full Markdown of every page`, async ({ request }) => {
      const response = await get(request, path);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("text/plain");
      expect(await response.text()).toBe(expected);
    });
  }

  test("the registry the install block points at serves the index, an item and its source", async ({
    request,
  }) => {
    const index = (await (await get(request, "/r/registry.json")).json()) as {
      items: { name: string }[];
    };
    expect(index.items.map((item) => item.name)).toContain("button");
    const item = (await (await get(request, "/r/button.json")).json()) as {
      name: string;
      files: { target: string; content: string }[];
    };
    expect(item.name).toBe("button");
    expect(item.files.length).toBeGreaterThan(0);
    for (const file of item.files) {
      expect(file.target).toContain("components/okui/");
      expect(file.content.length).toBeGreaterThan(100);
    }
  });
});

test.describe("robots.txt and the sitemap", () => {
  test("robots.txt names the crawlers, allows the docs and hides the lab", async ({ request }) => {
    const text = await (await get(request, "/robots.txt")).text();
    for (const crawler of CRAWLERS) expect(text).toContain(`User-Agent: ${crawler}\n`);
    for (const line of [
      "Allow: /en",
      "Allow: /ar",
      "Allow: /r",
      "Allow: /*.txt$",
      "Allow: /*.md$",
      "Disallow: /lab/",
    ]) {
      expect(text).toContain(`${line}\n`);
    }
    expect(text).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });

  test("the sitemap lists every page once per language with its alternates", async ({
    request,
  }) => {
    const xml = await (await get(request, "/sitemap.xml")).text();
    const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((block) => ({
      loc: /<loc>([^<]+)<\/loc>/.exec(block[1]!)![1]!,
      alternates: Object.fromEntries(
        [...block[1]!.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((a) => [a[1]!, a[2]!]),
      ),
    }));
    expect(entries.map((entry) => entry.loc).sort()).toEqual(
      siteRoutes()
        .map((r) => r.url)
        .sort(),
    );
    for (const route of siteRoutes()) {
      const entry = entries.find((e) => e.loc === route.url)!;
      expect(entry.alternates).toEqual(alternateLanguages(route.page));
    }
  });
});

test("nothing the site serves for answer engines names a forbidden library", async ({
  request,
}) => {
  const paths = [
    "/llms.txt",
    "/llms-full.txt",
    "/robots.txt",
    "/sitemap.xml",
    ...LOCALES.flatMap((locale) => [llmsPath(locale), llmsFullPath(locale)]),
    ...siteRoutes().map((route) => route.twinPath),
  ];
  const found: string[] = [];
  for (const path of paths) {
    const text = await (await get(request, path)).text();
    for (const library of forbiddenIn(text)) found.push(`${path} names ${library}`);
  }
  expect(found).toEqual([]);
});
