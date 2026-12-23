// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Citation, linkOf, quoteLink, siteOf } from "../../registry/okui/components/citation";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const ONE = [{ url: "https://www.example.com/a/b?x=1", title: "A page" }];
const THREE = [
  { url: "https://nature.com/x", title: "One" },
  { url: "https://who.int/y", title: "Two" },
  { url: "https://nature.com/x", title: "One again" },
  { url: "https://bbc.co.uk/z", title: "Three" },
];

describe("Citation", () => {
  test("is a button with the site's name, without www", () => {
    const out = html(<Citation sources={ONE} />);
    expect(out).toMatch(/<button/);
    expect(out).toContain("example.com");
    expect(out).not.toContain("www.");
    expect(out).toContain('data-slot="citation"');
  });

  test("is named for a screen reader with the count and every site", () => {
    const out = html(<Citation sources={THREE} />);
    // The name is the button's own text, so it holds what is shown and then the count and the sites.
    const text = (markup: string) => markup.replaceAll("<!-- -->", "");
    expect(text(out)).toContain(
      `<span class="sr-only">, ${en.citation.heading(3)}: nature.com, who.int, bbc.co.uk</span>`,
    );
    const one = html(<Citation sources={ONE} />);
    expect(text(one)).toContain(`, ${en.citation.heading(1)}: example.com</span>`);
  });

  test("says how many more there are, once an address twice is listed once", () => {
    const out = html(<Citation sources={THREE} />);
    expect(out).toContain("nature.com");
    expect(out).toContain("+2");
    expect(html(<Citation sources={ONE} />)).not.toContain("+");
  });

  test("a label replaces the name and the count on the button", () => {
    const out = html(<Citation sources={THREE} label="1" />);
    expect(out).toContain(">1<");
    expect(out).not.toContain("+2");
    expect(out).toContain("nature.com, who.int, bbc.co.uk");
  });

  test("with no sources it draws nothing", () => {
    expect(html(<Citation sources={[]} />)).toBe("");
  });

  test("the visible name is part of the accessible name", () => {
    expect(html(<Citation sources={ONE} />)).not.toContain("aria-label=");
    expect(html(<Citation sources={ONE} />)).not.toMatch(
      /<span[^>]*aria-hidden="true"[^>]*>example\.com/,
    );
  });

  test("uses logical classes only", () => {
    const out = html(<Citation sources={THREE} />);
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("inside a paragraph", () => {
  // A popup renders in place, so the card is inside whatever holds the Citation: a paragraph. Only
  // phrasing elements may be in one, so the card has no div, list, heading or paragraph.
  test("the component writes no block element", async () => {
    const source = await Bun.file("registry/okui/components/citation.tsx").text();
    const code = source.replace(/\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
    expect(code).not.toMatch(/<(div|ul|ol|li|p|h[1-6]|section|dl)[\s>]/);
    expect(code).not.toMatch(/Popover(Header|Title|Description|Footer)/);
  });

  test("the wrapper is a span", () => {
    expect(html(<Citation sources={ONE} />).startsWith("<span")).toBe(true);
  });
});

describe("addresses", () => {
  test("siteOf gives the host without www and keeps what is not an address", () => {
    expect(siteOf("https://www.example.com/a")).toBe("example.com");
    expect(siteOf("http://sub.a.org:8080/x")).toBe("sub.a.org");
    expect(siteOf("not a url")).toBe("not a url");
  });

  test("linkOf links only http and https", () => {
    expect(linkOf("https://a.test/x")).toBe("https://a.test/x");
    expect(linkOf("http://a.test")).toBe("http://a.test");
    expect(linkOf("javascript:alert(1)")).toBeUndefined();
    expect(linkOf("data:text/html,x")).toBeUndefined();
    expect(linkOf("mailto:a@b.c")).toBeUndefined();
    expect(linkOf("/relative")).toBeUndefined();
  });
});

describe("messages", () => {
  test("headings have the Arabic forms", () => {
    expect(en.citation.heading(1)).toBe("Source");
    expect(en.citation.heading(3)).toBe("3 sources");
    expect(ar.citation.heading(1)).toBe("مصدر");
    expect(ar.citation.heading(2)).toBe("مصدران");
    expect(ar.citation.heading(4)).toBe("4 مصادر");
    expect(ar.citation.heading(12)).toBe("12 مصدرًا");
    expect(ar.citation.more(2)).toBe("+2");
    expect(ar.citation.opensInNewTab).toMatch(/[؀-ۿ]/);
  });

  test("a quote becomes a text fragment on the link", () => {
    expect(quoteLink("https://a.com/x", "Honey never spoils")).toBe(
      "https://a.com/x#:~:text=Honey%20never%20spoils",
    );
    expect(quoteLink("https://a.com/x", "  ")).toBe("https://a.com/x");
    expect(quoteLink("https://a.com/x", undefined)).toBe("https://a.com/x");
    expect(quoteLink("https://a.com/x#top", "Honey")).toBe("https://a.com/x#top");
    expect(quoteLink("https://a.com/x", "a-b, c&d")).toBe(
      "https://a.com/x#:~:text=a%2Db%2C%20c%26d",
    );
  });

  test("a long quote is cut to its first and last words", () => {
    const words = Array.from({ length: 30 }, (_, at) => `w${at}`);
    const link = quoteLink("https://a.com/", words.join(" "));
    expect(link).toBe(
      "https://a.com/#:~:text=w0%20w1%20w2%20w3%20w4%20w5,w24%20w25%20w26%20w27%20w28%20w29",
    );
  });

  test("it says the passage out loud in both languages", () => {
    expect(en.citation.quoted).toBe("Quoted passage");
    expect(ar.citation.quoted).toBe("المقطع المقتبس");
  });
});
