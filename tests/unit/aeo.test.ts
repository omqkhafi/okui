// SPDX-License-Identifier: Apache-2.0
// The AEO layer: Markdown twins, llms.txt, JSON-LD, hreflang, the sitemap and robots.txt, all built
// from the content. The request-level checks against the built site are in tests/e2e/aeo.e2e.ts.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { contentMetadata } from "../../app/_components/content-route";
import { ALLOW, CRAWLERS, DISALLOW } from "../../app/_lib/crawlers";
import { getPage, getPages, type Page } from "../../app/_lib/content";
import { getFaq } from "../../app/_lib/faq";
import { pageJsonLd } from "../../app/_lib/jsonld";
import { LOCALES } from "../../app/_lib/locale";
import { llmsFull, llmsFullPath, llmsIndex, llmsLocale, llmsPath } from "../../app/_lib/llms";
import { pageToMarkdown } from "../../app/_lib/markdown";
import { parseBody, type TemplateOptions } from "../../app/_lib/mdx";
import { llmsMessages } from "../../app/_lib/llms-messages";
import { prefersMarkdown } from "../../app/_lib/negotiate";
import { alternateLanguages, routeOf, siteRoutes } from "../../app/_lib/routes";
import {
  INSTALL_COMMAND,
  REGISTRY_INDEX_URL,
  REGISTRY_URL_TEMPLATE,
  REPO_URL,
  SAME_AS,
  SITE_DESCRIPTION,
  SITE_URL,
  absoluteUrl,
  installToken,
} from "../../app/_lib/site";
import robots from "../../app/robots";
import sitemap from "../../app/sitemap";
import { GET as twin, generateStaticParams } from "../../app/twin/[locale]/[[...slug]]/route";
import { checkLlmsFormat, forbiddenIn, llmsLinks } from "../support/aeo";
import { root } from "./helpers/files";

const allPages = () => LOCALES.flatMap((locale) => getPages(locale));
const name = (page: Page) => `${page.locale}${page.path === "/" ? "" : page.path}`;

describe("site constants", () => {
  test("the base URL and the public identity are one set of constants", () => {
    expect(SITE_URL).toBe("https://ui.omqkhafi.dev");
    expect(SAME_AS).toEqual(["https://github.com/omqkhafi", "https://github.com/omqkhafi/okui"]);
    expect(REPO_URL).toBe("https://github.com/omqkhafi/okui");
    expect(absoluteUrl("/en")).toBe("https://ui.omqkhafi.dev/en");
    expect(getPage("en", [])!.description).toBe(SITE_DESCRIPTION);
  });

  test("the registry entry shown in the docs is the one in the constants", () => {
    const entry = `"@okui": "${REGISTRY_URL_TEMPLATE}"`;
    expect(REGISTRY_URL_TEMPLATE).toBe("https://ui.omqkhafi.dev/r/{name}.json");
    // The home page no longer carries the quick start; the installation page is where it is shown.
    for (const locale of LOCALES) {
      expect(getPage(locale, ["docs", "installation"])!.body).toContain(entry);
    }
    expect(llmsIndex()).toContain(entry);
  });
});

describe("answer-first descriptions", () => {
  // One sentence: it ends with a full stop, and no full stop, question mark or ellipsis is
  // followed by more text. A period inside a word, as in `components.json`, is not a stop.
  const problem = (description: string): string | undefined => {
    const text = description.trim();
    if (!text) return "has no description";
    if (!/[.!?؟]$/.test(text)) return "does not end with a full stop";
    if (/[.!?؟…]["')\]]*\s+\S/.test(text.slice(0, -1))) return "is more than one sentence";
    if (text.split(/\s+/).length < 4) return "is too short to define the page";
    return undefined;
  };

  test("every page has a one-sentence description, and a failure names the page", () => {
    const failures = allPages().flatMap((page) => {
      const found = problem(page.description);
      return found ? [`${name(page)} ${found}: "${page.description}"`] : [];
    });
    expect(failures).toEqual([]);
  });

  test("the check itself rejects what it should", () => {
    expect(problem("")).toBeDefined();
    expect(problem("A button. And a second sentence.")).toBe("is more than one sentence");
    expect(problem("زر أصلي. وجملة ثانية.")).toBe("is more than one sentence");
    expect(problem("A button with no full stop")).toBeDefined();
    expect(problem("Reads components.json and installs a button.")).toBeUndefined();
  });
});

describe("Markdown twins", () => {
  test("every page of both languages has one twin, at its path plus .md", () => {
    const routes = siteRoutes();
    expect(routes.length).toBe(allPages().length);
    expect(new Set(routes.map((route) => route.twinPath)).size).toBe(routes.length);
    expect(routeOf(getPage("en", ["docs", "components", "button"])!).twinPath).toBe(
      "/en/docs/components/button.md",
    );
    expect(routeOf(getPage("ar", [])!).twinPath).toBe("/ar.md");
    for (const route of routes) {
      expect(route.twinPath).toBe(`${route.path}.md`);
      expect(route.twinUrl).toBe(`${SITE_URL}${route.twinPath}`);
    }
  });

  test("the twin route is generated for every page and nothing else", () => {
    const params = generateStaticParams().map((entry) => `${entry.locale}/${entry.slug.join("/")}`);
    const pages = allPages().map((page) => `${page.locale}/${page.slug.join("/")}`);
    expect(params.sort()).toEqual(pages.sort());
  });

  test("a twin is the page's Markdown, served as text/markdown with a canonical link", async () => {
    for (const page of allPages()) {
      const response = await twin(new Request("http://localhost/twin"), {
        params: Promise.resolve({ locale: page.locale, slug: page.slug }),
      });
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
      expect(response.headers.get("link")).toBe(`<${routeOf(page).url}>; rel="canonical"`);
      expect(await response.text()).toBe(`${pageToMarkdown(page)}\n`);
    }
    const missing = await twin(new Request("http://localhost/twin"), {
      params: Promise.resolve({ locale: "en", slug: ["nope"] }),
    });
    expect(missing.status).toBe(404);
  });

  test("Accept: text/markdown asks for the twin only when it is named and not outranked", () => {
    expect(prefersMarkdown("text/markdown")).toBe(true);
    expect(prefersMarkdown("text/markdown, text/html;q=0.9")).toBe(true);
    expect(prefersMarkdown("text/html;q=0.8, text/markdown;q=0.9, */*;q=0.1")).toBe(true);
    expect(prefersMarkdown("text/markdown, text/html")).toBe(true);
    expect(prefersMarkdown("text/html, text/markdown")).toBe(false);
    expect(prefersMarkdown("text/html, text/markdown;q=0.5")).toBe(false);
    expect(prefersMarkdown("text/markdown;q=0")).toBe(false);
    // A browser, curl and crawlers send these; they want the page.
    expect(prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")).toBe(
      false,
    );
    expect(prefersMarkdown("*/*")).toBe(false);
    expect(prefersMarkdown("")).toBe(false);
    expect(prefersMarkdown(null)).toBe(false);
  });

  test("the rewrites and the proxy leave the extension skip and the locale redirect in place", () => {
    const proxy = readFileSync(join(root, "proxy.ts"), "utf8");
    expect(proxy).toContain("isLocale(first)");
    expect(proxy).toContain("preferredLocale");
    expect(proxy).toContain(".*\\\\..*"); // paths with an extension still skip the proxy
    expect(proxy).toContain('"Vary"');
  });
});

describe("llms.txt", () => {
  test("the words around the commands exist in both languages, with no empty string", () => {
    const keys = (value: object): string[] =>
      Object.entries(value).flatMap(([key, entry]) =>
        typeof entry === "object" ? keys(entry).map((sub) => `${key}.${sub}`) : [key],
      );
    expect(keys(llmsMessages.ar)).toEqual(keys(llmsMessages.en));
    const empty = (value: object): boolean =>
      Object.values(value).some((entry) =>
        typeof entry === "object" ? empty(entry) : String(entry).trim() === "",
      );
    expect(empty(llmsMessages.en) || empty(llmsMessages.ar)).toBe(false);
  });

  const files = {
    "/llms.txt": llmsIndex(),
    ...Object.fromEntries(LOCALES.map((locale) => [llmsPath(locale), llmsLocale(locale)])),
  };
  const byLocale = Object.fromEntries(LOCALES.map((l) => [l, llmsLocale(l)])) as Record<
    (typeof LOCALES)[number],
    string
  >;
  const twinUrls = new Set(siteRoutes().map((route) => route.twinUrl));
  const known = new Set([
    ...twinUrls,
    REGISTRY_INDEX_URL,
    ...[
      "/llms-full.txt",
      "/llms.txt",
      ...LOCALES.flatMap((l) => [llmsPath(l), llmsFullPath(l)]),
    ].map(absoluteUrl),
  ]);

  for (const [path, text] of Object.entries(files)) {
    describe(path, () => {
      test("follows the llms.txt format and opens with how to install", () => {
        expect(checkLlmsFormat(text)).toEqual([]);
        const firstSection = text.indexOf("\n## ");
        expect(text.indexOf("components/okui/")).toBeLessThan(firstSection);
        expect(text.indexOf("@okui/button")).toBeLessThan(firstSection);
        expect(text.indexOf("npm install okui")).toBeLessThan(firstSection);
      });

      test("every link is a Markdown twin, the registry index or another llms file", () => {
        const links = llmsLinks(text);
        expect(links.filter((url) => !known.has(url))).toEqual([]);
        expect(new Set(links).size).toBe(links.length);
      });
    });
  }

  test("the index links every page of both languages, a language file only its own", () => {
    const pagesIn = (text: string) => llmsLinks(text).filter((url) => twinUrls.has(url));
    expect(pagesIn(llmsIndex()).sort()).toEqual([...twinUrls].sort());
    for (const locale of LOCALES) {
      const own = siteRoutes(locale).map((route) => route.twinUrl);
      expect(pagesIn(llmsLocale(locale)).sort()).toEqual(own.sort());
    }
  });

  test("a line carries the page's frontmatter description, and a component its install token and command", () => {
    expect(llmsIndex()).toContain("## Components (Arabic)");
    for (const route of siteRoutes()) {
      const text = byLocale[route.locale];
      const line = text.split("\n").find((l) => l.includes(`(${route.twinUrl})`));
      expect(line, name(route.page)).toBeDefined();
      expect(line).toContain(`[${route.page.title}]`);
      expect(line).toContain(`: ${route.page.description}`);
      if (route.page.item) {
        const token = installToken(route.page.item);
        expect(token).toBe(`@okui/${route.page.item}`);
        expect(line).toContain(`\`${token}\``);
        expect(line).toContain(`\`${INSTALL_COMMAND} ${token}\``);
      } else {
        expect(line).not.toContain("@okui/");
      }
    }
  });

  test("llms-full holds the full Markdown of every page, and the language files only their own", () => {
    const full = llmsFull();
    for (const page of allPages()) expect(full).toContain(pageToMarkdown(page));
    expect(checkLlmsFormat(full.split("\n---\n")[0]!.replace(/\n+$/, "\n## x\n"))).toEqual([]);
    for (const locale of LOCALES) {
      const text = llmsFull(locale);
      for (const page of getPages(locale)) expect(text).toContain(pageToMarkdown(page));
      const other = getPages(locale === "en" ? "ar" : "en");
      for (const page of other) expect(text).not.toContain(`Source: ${routeOf(page).url}\n`);
    }
  });

  test("the registry endpoints it points at exist and hold the source", () => {
    const index = JSON.parse(readFileSync(join(root, "registry.json"), "utf8")) as {
      items: { name: string }[];
    };
    expect(REGISTRY_INDEX_URL).toBe(`${SITE_URL}/r/registry.json`);
    for (const page of allPages().filter((p) => p.item)) {
      expect(index.items.map((item) => item.name)).toContain(page.item!);
    }
  });
});

describe("FAQ", () => {
  const options: TemplateOptions = {
    locale: "en",
    kind: "doc",
    group: "components",
    related: [],
  };
  const tree = (body: string) => parseBody(body, "faq.mdx", options).tree;

  test("each ### under ## FAQ is a question and the text under it the answer", () => {
    const body = [
      "## Intro {/* #intro */}",
      "",
      "Text.",
      "",
      "## FAQ {/* #faq */}",
      "",
      "### Is it `fast`? {/* #q1 */}",
      "",
      "Yes.",
      "",
      "- One",
      "- Two",
      "",
      "### Is it free? {/* #q2 */}",
      "",
      "No.",
      "",
      "## After {/* #after */}",
      "",
      "More.",
    ].join("\n");
    expect(getFaq(tree(body), "faq.mdx")).toEqual([
      { id: "q1", question: "Is it fast?", answer: "Yes.\nOne\nTwo" },
      { id: "q2", question: "Is it free?", answer: "No." },
    ]);
    expect(getFaq(tree("## Intro {/* #intro */}\n\nText."), "faq.mdx")).toEqual([]);
  });

  test("a malformed FAQ fails the build with the file name", () => {
    const faq = (rest: string) => `## FAQ {/* #faq */}\n\n${rest}`;
    expect(() => getFaq(tree(faq("Loose text.")), "x.mdx")).toThrow("x.mdx");
    expect(() => getFaq(tree(faq("")), "x.mdx")).toThrow("no question");
    expect(() =>
      getFaq(tree(faq("### Why? {/* #q */}\n\n### Who? {/* #r */}\n\nMe.")), "x.mdx"),
    ).toThrow("no answer");
    expect(() =>
      getFaq(tree(faq("### Why? {/* #q */}\n\n<Callout>Hi</Callout>")), "x.mdx"),
    ).toThrow("text, not");
  });

  test("Button, Input and Field have a real FAQ of two or three questions in both languages", () => {
    for (const locale of LOCALES) {
      for (const slug of ["button", "input", "field"]) {
        const page = getPage(locale, ["docs", "components", slug])!;
        expect(page.faq.length, name(page)).toBeGreaterThanOrEqual(2);
        expect(page.faq.length, name(page)).toBeLessThanOrEqual(3);
        expect(page.headings.some((h) => h.id === "faq" && h.depth === 2)).toBe(true);
        for (const item of page.faq) {
          expect(item.question.endsWith("?") || item.question.endsWith("؟"), item.question).toBe(
            true,
          );
          expect(item.answer.length).toBeGreaterThan(20);
        }
      }
    }
  });
});

describe("JSON-LD", () => {
  const types = (page: Page) =>
    pageJsonLd(page)
      ["@graph"].map((node) => node["@type"])
      .sort();

  test("every page parses and has the types of its kind", () => {
    for (const page of allPages()) {
      const document = JSON.parse(JSON.stringify(pageJsonLd(page))) as ReturnType<
        typeof pageJsonLd
      >;
      expect(document["@context"]).toBe("https://schema.org");
      const expected =
        page.kind === "home"
          ? ["Organization", "WebSite"]
          : ["BreadcrumbList", "TechArticle", ...(page.faq.length ? ["FAQPage"] : [])].sort();
      expect(types(page), name(page)).toEqual(expected);
    }
  });

  test("the home page carries the organization with its sameAs, and the site", () => {
    for (const locale of LOCALES) {
      const graph = pageJsonLd(getPage(locale, [])!)["@graph"];
      const org = graph.find((node) => node["@type"] === "Organization")!;
      expect(org.sameAs).toEqual([...SAME_AS]);
      expect(org.url).toBe(SITE_URL);
      const site = graph.find((node) => node["@type"] === "WebSite")!;
      expect(site.url).toBe(SITE_URL);
      expect(site.description).toBe(getPage(locale, [])!.description);
    }
  });

  test("a docs page gets its title, description, language, address and a breadcrumb that ends at it", () => {
    for (const page of allPages().filter((p) => p.kind !== "home")) {
      const graph = pageJsonLd(page)["@graph"];
      const article = graph.find((node) => node["@type"] === "TechArticle")!;
      expect(article.headline).toBe(page.title);
      expect(article.description).toBe(page.description);
      expect(article.inLanguage).toBe(page.locale);
      expect(article.url).toBe(routeOf(page).url);
      const crumbs = (graph.find((node) => node["@type"] === "BreadcrumbList")!.itemListElement ??
        []) as { position: number; name: string; item: string }[];
      expect(crumbs.map((crumb) => crumb.position)).toEqual(crumbs.map((_, i) => i + 1));
      expect(crumbs[0]!.item).toBe(routeOf(getPage(page.locale, [])!).url);
      expect(crumbs.at(-1)).toMatchObject({ name: page.title, item: routeOf(page).url });
      // Home, then one crumb for each segment of the path, so a sub-page of a component has four.
      expect(crumbs.length).toBe(page.slug.length + 1);
    }
  });

  test("FAQPage comes from the page's own FAQ section", () => {
    for (const page of allPages().filter((p) => p.faq.length > 0)) {
      const faq = pageJsonLd(page)["@graph"].find((node) => node["@type"] === "FAQPage")!;
      const entities = faq.mainEntity as {
        name: string;
        acceptedAnswer: { text: string };
      }[];
      expect(entities.map((q) => q.name)).toEqual(page.faq.map((q) => q.question));
      expect(entities.map((q) => q.acceptedAnswer.text)).toEqual(page.faq.map((q) => q.answer));
      // The visible headings are the same questions.
      for (const item of page.faq) {
        expect(page.headings.find((h) => h.id === item.id)?.text).toBe(item.question);
      }
    }
  });
});

describe("hreflang", () => {
  test("every page names its other-language page, English as the default, and the other page names it back", () => {
    for (const page of allPages()) {
      const table = alternateLanguages(page);
      expect(Object.keys(table).sort(), name(page)).toEqual(["ar", "en", "x-default"]);
      expect(table["x-default"]).toBe(table.en!);
      const sibling = getPage(page.locale === "en" ? "ar" : "en", page.slug);
      expect(sibling, name(page)).toBeDefined();
      expect(alternateLanguages(sibling!)).toEqual(table);
      for (const locale of LOCALES) {
        expect(table[locale]).toBe(routeOf(getPage(locale, page.slug)!).url);
      }
    }
  });

  test("the page metadata carries the canonical URL, the alternates and the Markdown twin", async () => {
    for (const page of allPages()) {
      const metadata = await contentMetadata(page.locale, {
        params: Promise.resolve({ slug: page.slug }),
      });
      expect(metadata.description).toBe(page.description);
      expect(metadata.alternates).toEqual({
        canonical: routeOf(page).url,
        languages: alternateLanguages(page),
        types: { "text/markdown": routeOf(page).twinUrl },
      });
    }
  });
});

describe("robots.txt and the sitemap", () => {
  test("robots names every crawler, allows the docs, the registry and the text files, and hides the lab", () => {
    const { rules, sitemap: map } = robots();
    expect(map).toBe(`${SITE_URL}/sitemap.xml`);
    const list = Array.isArray(rules) ? rules : [rules];
    const named = list.flatMap((rule) => [rule.userAgent ?? []].flat());
    for (const crawler of [
      "GPTBot",
      "OAI-SearchBot",
      "ChatGPT-User",
      "ClaudeBot",
      "Claude-User",
      "PerplexityBot",
      "Google-Extended",
      "Applebot-Extended",
      "CCBot",
    ]) {
      expect(named, crawler).toContain(crawler);
    }
    expect(named).toEqual([...CRAWLERS, "*"]);
    for (const rule of list) {
      expect(rule.allow).toEqual(ALLOW);
      expect(rule.disallow).toEqual(DISALLOW);
    }
    expect(ALLOW).toEqual(expect.arrayContaining(["/en", "/ar", "/r", "/*.txt$", "/*.md$"]));
    expect(DISALLOW).toEqual(["/lab/"]);
  });

  test("the sitemap lists every page once per language, each with the same alternates as the page", () => {
    const entries = sitemap();
    expect(entries.map((entry) => entry.url).sort()).toEqual(
      siteRoutes()
        .map((r) => r.url)
        .sort(),
    );
    expect(new Set(entries.map((entry) => entry.url)).size).toBe(entries.length);
    for (const locale of LOCALES) {
      expect(entries.filter((entry) => entry.url.startsWith(`${SITE_URL}/${locale}`)).length).toBe(
        getPages(locale).length,
      );
    }
    for (const route of siteRoutes()) {
      const entry = entries.find((e) => e.url === route.url)!;
      expect(entry.alternates?.languages).toEqual(alternateLanguages(route.page));
    }
  });
});

describe("what is generated names no library the brief forbids", () => {
  test("the forbidden list catches a name and ignores a longer word", () => {
    expect(forbiddenIn("Inspired by Material UI.")).toEqual(["Material UI"]);
    expect(forbiddenIn("built with MUI")).toEqual(["MUI"]);
    expect(forbiddenIn("a community of fans")).toEqual([]);
    expect(forbiddenIn("UI SDK, Hugeicons, Tailwind, Next.js and the shadcn registry")).toEqual([]);
  });

  test("llms files, twins, structured data, robots and the sitemap", () => {
    const generated: Record<string, string> = {
      "/llms.txt": llmsIndex(),
      "/llms-full.txt": llmsFull(),
      "robots.txt": JSON.stringify(robots()),
      "sitemap.xml": JSON.stringify(sitemap()),
    };
    for (const locale of LOCALES) {
      generated[llmsPath(locale)] = llmsLocale(locale);
      generated[llmsFullPath(locale)] = llmsFull(locale);
    }
    for (const page of allPages()) {
      generated[`${name(page)}.md`] = pageToMarkdown(page);
      generated[`${name(page)} JSON-LD`] = JSON.stringify(pageJsonLd(page));
    }
    const found = Object.entries(generated).flatMap(([file, text]) =>
      forbiddenIn(text).map((library) => `${file} names ${library}`),
    );
    expect(found).toEqual([]);
  });
});
