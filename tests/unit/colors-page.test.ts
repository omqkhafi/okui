// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import config from "../../next.config";
import { getPage, getPages } from "../../app/_lib/content";
import { toHex } from "../../app/_lib/color";
import {
  AA,
  AAA,
  AA_LARGE,
  wcagLevel,
  COLOR_FORMATS,
  colorContrast,
  colorValue,
  fill,
  isColorFormat,
  paletteText,
  partNames,
  COLOR_PARTS,
} from "../../app/_lib/colors-page";
import { llmsIndex, llmsLocale } from "../../app/_lib/llms";
import { pageToMarkdown as markdownOf } from "../../app/_lib/markdown";
import { siteMessages } from "../../app/_lib/messages";
import {
  ALL_PALETTES,
  PALETTE_GROUPS,
  TAILWIND_STEPS,
  paletteScale,
} from "../../app/_lib/palettes";
import { siteRoutes } from "../../app/_lib/routes";
import { buildSearchIndex } from "../../app/_lib/search-index";

// Getting one page parses every page of its language (some 2.5 MB of MDX each). The content is read
// here, once for the file, so that cost is not charged to whichever test asks first.
for (const locale of ["en", "ar"] as const) getPages(locale);

describe("the value of a color in each format", () => {
  test("every format, for every step of every palette, is a non-empty string of its own shape", () => {
    const shapes: Record<(typeof COLOR_FORMATS)[number], RegExp> = {
      oklch: /^oklch\(/,
      hex: /^#[0-9a-f]{6}$/,
      rgb: /^rgb\(/,
      hsl: /^hsl\(/,
      var: /^var\(--color-[a-z]+-\d+\)$/,
      class: /^bg-[a-z]+-\d+$/,
    };
    for (const name of ALL_PALETTES) {
      for (const step of TAILWIND_STEPS) {
        for (const format of COLOR_FORMATS) {
          expect(colorValue(name, step, format)).toMatch(shapes[format]);
        }
      }
    }
  });

  test("hex is the OKLCH color converted, and var and class name the step", () => {
    expect(colorValue("blue", 600, "hex")).toBe(toHex(paletteScale("blue")[600]));
    expect(colorValue("blue", 600, "var")).toBe("var(--color-blue-600)");
    expect(colorValue("zinc", 50, "class")).toBe("bg-zinc-50");
  });

  test("a whole palette copies as declarations, or as the names themselves", () => {
    const hex = paletteText("red", "hex").split("\n");
    expect(hex).toHaveLength(TAILWIND_STEPS.length);
    expect(hex[0]).toBe(`--color-red-50: ${colorValue("red", 50, "hex")};`);
    expect(paletteText("red", "class").split("\n")).toEqual(
      TAILWIND_STEPS.map((step) => `bg-red-${step}`),
    );
  });

  test("a format is told from anything else", () => {
    expect(COLOR_FORMATS.every(isColorFormat)).toBe(true);
    expect(isColorFormat("cmyk")).toBe(false);
    expect(isColorFormat(null)).toBe(false);
  });
});

describe("contrast of a step on white and black", () => {
  test("the lightest step reads on black and the darkest on white", () => {
    expect(colorContrast("neutral", 50).text).toBe("black");
    expect(colorContrast("neutral", 950).text).toBe("white");
    expect(colorContrast("neutral", 50).black).toBeGreaterThan(AA);
    expect(colorContrast("neutral", 950).white).toBeGreaterThan(AA);
  });

  test("the two ratios are real WCAG ratios, between 1 and 21", () => {
    for (const name of ALL_PALETTES) {
      for (const step of TAILWIND_STEPS) {
        const { white, black } = colorContrast(name, step);
        for (const ratio of [white, black]) {
          expect(ratio).toBeGreaterThanOrEqual(1);
          expect(ratio).toBeLessThanOrEqual(21);
        }
      }
    }
  });
});

describe("the parts of the page", () => {
  test("the neutrals are the plain gray then the tinted ones, the colors are the rest, and together they are every palette once", () => {
    const [neutrals, colors] = COLOR_PARTS.map((part) => partNames(part));
    expect(neutrals![0]).toBe("neutral");
    expect(neutrals).toEqual([...partNames("neutral"), ...partNames("tinted")]);
    expect(colors).toEqual(partNames("color"));
    expect([...neutrals!, ...colors!].toSorted()).toEqual([...ALL_PALETTES].toSorted());
  });

  test("the page says each part once, in both languages, and draws it from the same list", () => {
    for (const locale of ["en", "ar"] as const) {
      const body = getPage(locale, ["colors"])!.body;
      for (const part of COLOR_PARTS) {
        expect(body.split(`<ColorPalettes group="${part}" />`)).toHaveLength(2);
      }
      expect(body).not.toContain("<ColorFormat");
      const markdown = markdownOf(getPage(locale, ["colors"])!);
      for (const name of partNames("neutrals")) expect(markdown).toContain(name);
    }
  });
});

describe("messages", () => {
  test("both languages have every key, and the slots are the same", () => {
    const keys = (value: unknown): string[] =>
      typeof value === "object" && value !== null
        ? Object.entries(value).flatMap(([key, child]) =>
            keys(child).map((rest) => `${key}.${rest}`),
          )
        : [""];
    expect(keys(siteMessages.ar.colorsPage)).toEqual(keys(siteMessages.en.colorsPage));
    const slots = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]);
    expect(slots(siteMessages.ar.colorsPage.copiedColor)).toEqual(
      slots(siteMessages.en.colorsPage.copiedColor),
    );
    expect(fill("Copied {name}: {value}", { name: "blue-600", value: "#2563eb" })).toBe(
      "Copied blue-600: #2563eb",
    );
  });
});

describe("Colors is a page the site lists, and the docs page's addresses lead to it", () => {
  test("both languages have it, as an app page that is not in the sidebar, with its FAQ", () => {
    for (const locale of ["en", "ar"] as const) {
      const page = getPage(locale, ["colors"])!;
      expect(page.kind).toBe("app");
      expect(page.path).toBe("/colors");
      expect(page.body).toContain("## ");
      expect(siteRoutes(locale).map((route) => route.path)).toContain(`/${locale}/colors`);
      expect(buildSearchIndex(locale).map((entry) => entry.url)).toContain(`/${locale}/colors`);
      expect(llmsLocale(locale)).toContain(`/${locale}/colors.md`);
      // The Markdown twin lists every color, so a reader without the script has the data.
      const markdown = markdownOf(page);
      for (const { names } of PALETTE_GROUPS) {
        for (const name of names) expect(markdown).toContain(name);
      }
      expect(markdown).toContain(colorValue("blue", 600, "oklch"));
      expect(getPages(locale).some((entry) => entry.path === "/docs/themes/colors")).toBe(false);
    }
    expect(llmsIndex()).toContain("/en/colors.md");
  });

  test("every address the docs page had redirects, permanently, to Colors", async () => {
    const rules = (await config.redirects?.()) ?? [];
    const sources = new Map(rules.map((rule) => [rule.source, rule]));
    for (const [source, destination] of [
      ["/:locale(en|ar)/docs/themes/colors", "/:locale/colors"],
      ["/:locale(en|ar)/docs/themes/colors.md", "/:locale/colors.md"],
      ["/:locale(en|ar)/themes/colors", "/:locale/colors"],
      ["/:locale(en|ar)/themes/colors.md", "/:locale/colors.md"],
    ] as const) {
      expect(sources.get(source)).toMatchObject({ destination, permanent: true });
    }
    const order = rules.map((rule) => rule.source);
    expect(order.indexOf("/:locale(en|ar)/themes/colors")).toBeLessThan(
      order.findIndex((source) => source.includes(":section(")),
    );
  });
});

describe("wcagLevel", () => {
  test("AAA from 7:1, AA from 4.5:1, AA Large from 3:1, and fail below", () => {
    expect(wcagLevel(AAA)).toBe("aaa");
    expect(wcagLevel(21)).toBe("aaa");
    expect(wcagLevel(6.99)).toBe("aa");
    expect(wcagLevel(AA)).toBe("aa");
    expect(wcagLevel(4.49)).toBe("large");
    expect(wcagLevel(AA_LARGE)).toBe("large");
    expect(wcagLevel(2.99)).toBe("fail");
    expect(wcagLevel(1)).toBe("fail");
  });
});
