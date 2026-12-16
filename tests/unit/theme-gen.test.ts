// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";

import { parseOklchString, contrastRatio, toHex, parseHex } from "../../app/_lib/color";
import { ACCENT_NAMES, BASE_NAMES, TAILWIND_STEPS, paletteScale } from "../../app/_lib/palettes";
import {
  ACCENT_TOKENS,
  DEFAULT_CHOICE,
  TEXT_CONTRAST,
  TEXT_PAIRS,
  THEME_TOKENS,
  UI_CONTRAST,
  UI_PAIRS,
  accentItem,
  baseItem,
  choiceToParams,
  customItem,
  formatColor,
  generateTheme,
  paramsToChoice,
  themeCss,
  themeItems,
  type ThemeChoice,
  type Tokens,
} from "../../app/_lib/theme-gen";
import { readStyle, root, shippedRoot } from "./helpers/files";
import { declarations, findRule, parseCss } from "../../scripts/css";

const ratio = (tokens: Tokens, fg: string, bg: string) =>
  contrastRatio(parseOklchString(tokens[fg]!)!, parseOklchString(tokens[bg]!)!);

// The first pair of a theme that is under its contrast, or null.
function failure(theme: { light: Tokens; dark: Tokens }): string | null {
  for (const mode of ["light", "dark"] as const) {
    const tokens = theme[mode];
    for (const [fg, bg] of TEXT_PAIRS) {
      if (ratio(tokens, fg, bg) < TEXT_CONTRAST) return `${mode}: ${fg} on ${bg}`;
    }
    for (const [fg, bg] of UI_PAIRS) {
      if (ratio(tokens, fg, bg) < UI_CONTRAST) return `${mode}: ${fg} on ${bg}`;
    }
  }
  return null;
}

function complete(theme: { light: Tokens; dark: Tokens }) {
  for (const mode of [theme.light, theme.dark]) {
    expect(Object.keys(mode).sort()).toEqual([...THEME_TOKENS].sort());
    for (const value of Object.values(mode)) expect(parseOklchString(value)).not.toBeNull();
  }
}

describe("theme generator: the neutral theme", () => {
  test("generates exactly the file the app uses", async () => {
    const nodes = await readStyle("theme-neutral.css");
    const theme = generateTheme(DEFAULT_CHOICE);
    const strip = (vars: Record<string, string>) =>
      Object.fromEntries(Object.entries(vars).map(([k, v]) => [k.replace(/^--/, ""), v]));
    expect(theme.light).toEqual(strip(declarations(findRule(nodes, ":root"))));
    expect(theme.dark).toEqual(strip(declarations(findRule(nodes, ".dark"))));
  });
});

describe("theme generator: the dark ground", () => {
  test("the neutral dark is the docs site's ground, and a card is a step above it", () => {
    const dark = generateTheme(DEFAULT_CHOICE).dark;
    const l = (name: string) => parseOklchString(dark[name]!)!.l;
    expect([l("background"), l("card"), l("popover"), l("muted"), l("sidebar")]).toEqual([
      0.196, 0.226, 0.226, 0.285, 0.196,
    ]);
  });
});

describe("theme generator: every base and accent", () => {
  for (const base of BASE_NAMES) {
    test(`${base} base passes its contrast and defines every token`, () => {
      const theme = generateTheme({
        base: { kind: "palette", name: base },
        accent: { kind: "base" },
      });
      complete(theme);
      expect(failure(theme)).toBeNull();
    });

    test(`${base} base with each of the ${ACCENT_NAMES.length} accents passes its contrast`, () => {
      for (const accent of ACCENT_NAMES) {
        const theme = generateTheme({
          base: { kind: "palette", name: base },
          accent: { kind: "palette", name: accent },
        });
        complete(theme);
        expect(`${base}+${accent} ${failure(theme)}`).toBe(`${base}+${accent} null`);
      }
    });
  }

  test("a tinted base has a hue; neutral has none", () => {
    expect(parseOklchString(generateTheme(DEFAULT_CHOICE).light.border!)!.c).toBe(0);
    const zinc = generateTheme({
      base: { kind: "palette", name: "zinc" },
      accent: { kind: "base" },
    });
    expect(parseOklchString(zinc.light.border!)!.c).toBeGreaterThan(0);
  });

  test("an accent changes the primary and leaves the surfaces alone", () => {
    const plain = generateTheme(DEFAULT_CHOICE);
    const blue = generateTheme({
      base: { kind: "palette", name: "neutral" },
      accent: { kind: "palette", name: "blue" },
    });
    expect(blue.light.primary).not.toBe(plain.light.primary);
    for (const name of THEME_TOKENS) {
      if ((ACCENT_TOKENS as readonly string[]).includes(name)) continue;
      expect(blue.light[name]).toBe(plain.light[name]);
      expect(blue.dark[name]).toBe(plain.dark[name]);
    }
  });
});

// The light theme is layered: a raised surface is lighter than the page, a field fill is darker than
// both, and the grays that carry meaning keep a margin over the contrast the theme promises.
describe("theme generator: the light layers", () => {
  const lightness = (tokens: Tokens, name: string) => parseOklchString(tokens[name]!)!.l;
  const themes = [
    ...BASE_NAMES.map((name) => ({ name, base: { kind: "palette", name } as const })),
    { name: "tint 150", base: { kind: "tint", hue: 150, chroma: 0.04 } as const },
    { name: "tint 30", base: { kind: "tint", hue: 30, chroma: 0.04 } as const },
  ];

  for (const { name, base } of themes) {
    const light = generateTheme({ base, accent: { kind: "base" } }).light;

    test(`${name}: card and menu are raised above the page, and the fills sit below both`, () => {
      const step = (higher: string, lower: string) =>
        lightness(light, higher) - lightness(light, lower);
      expect(step("card", "background")).toBeGreaterThanOrEqual(0.02);
      expect(step("popover", "background")).toBeGreaterThanOrEqual(0.02);
      // A field fill is seen on the page and, more, on a card.
      expect(step("background", "muted")).toBeGreaterThanOrEqual(0.03);
      expect(step("card", "muted")).toBeGreaterThanOrEqual(0.055);
      expect(step("card", "secondary")).toBeGreaterThanOrEqual(0.045);
      expect(step("background", "secondary")).toBeGreaterThanOrEqual(0.02);
      expect(step("background", "accent")).toBeGreaterThanOrEqual(0.03);
      // The sidebar is its own step, below the page.
      expect(step("background", "sidebar")).toBeGreaterThanOrEqual(0.01);
      // The hairline is darker than every fill, so a border on a fill still shows.
      expect(step("muted", "border")).toBeGreaterThanOrEqual(0.025);
      expect(step("card", "border")).toBeGreaterThanOrEqual(0.08);
    });

    test(`${name}: the grays that carry meaning keep a margin`, () => {
      const surfaces = ["background", "card", "popover", "muted", "secondary", "accent"];
      for (const surface of surfaces) {
        // Secondary text: 5:1 where the promise is 4.5:1.
        expect(ratio(light, "muted-foreground", surface)).toBeGreaterThanOrEqual(5);
        // The edge of a control and the focus ring: 3.5:1 and 3.1:1 where the promise is 3:1.
        expect(ratio(light, "border-strong", surface)).toBeGreaterThanOrEqual(3.5);
        expect(ratio(light, "ring", surface)).toBeGreaterThanOrEqual(3.1);
      }
      // Tone text on the two surfaces it is most often set on.
      for (const tone of ["success", "warning", "info", "danger", "destructive"]) {
        for (const surface of ["card", "muted"]) {
          expect(ratio(light, tone, surface)).toBeGreaterThanOrEqual(4.8);
        }
      }
    });
  }

  test("the hairline decorates only: it is far below what a control edge needs", () => {
    const light = generateTheme(DEFAULT_CHOICE).light;
    expect(ratio(light, "border", "card")).toBeLessThan(1.5);
    expect(ratio(light, "border-strong", "card")).toBeGreaterThanOrEqual(UI_CONTRAST);
  });

  test("the dark theme keeps its own order: the page is the lowest and the card is above it", () => {
    const dark = generateTheme(DEFAULT_CHOICE).dark;
    expect(lightness(dark, "card")).toBeGreaterThan(lightness(dark, "background"));
    expect(lightness(dark, "muted")).toBeGreaterThan(lightness(dark, "card"));
  });
});

describe("theme generator: colors of your own", () => {
  const extremes = [
    "#000000",
    "#ffffff",
    "#808080",
    "#ffff00",
    "#00ff00",
    "#ff00ff",
    "#00ffff",
    "#0000ff",
    "#ff0000",
    "#fef08a",
    "#1e3a8a",
    "#6d28d9",
    "#f97316",
    "#0d9488",
  ];
  for (const color of extremes) {
    test(`accent ${color} passes its contrast on a tinted base`, () => {
      for (const base of [
        { kind: "palette", name: "neutral" },
        { kind: "palette", name: "slate" },
        { kind: "tint", hue: 150, chroma: 0.04 },
      ] as const) {
        const theme = generateTheme({ base, accent: { kind: "custom", color } });
        complete(theme);
        expect(`${color} on ${JSON.stringify(base)}: ${failure(theme)}`).toContain(": null");
      }
    });
  }

  test("a color that already passes is used as it is", () => {
    const theme = generateTheme({
      base: { kind: "palette", name: "neutral" },
      accent: { kind: "custom", color: "#2563eb" },
    });
    expect(theme.adjusted).toBe(false);
    expect(toHex(parseOklchString(theme.light.primary!)!)).toBe("#2563eb");
  });

  test("a color that cannot pass is moved, and the result says so", () => {
    const theme = generateTheme({
      base: { kind: "palette", name: "neutral" },
      accent: { kind: "custom", color: "#ffff00" },
    });
    expect(theme.adjusted).toBe(true);
  });

  test("every tint of your own passes its contrast", () => {
    for (let hue = 0; hue < 360; hue += 45) {
      for (const chroma of [0, 0.01, 0.025, 0.04]) {
        const theme = generateTheme({
          base: { kind: "tint", hue, chroma },
          accent: { kind: "base" },
        });
        complete(theme);
        expect(`${hue}/${chroma}: ${failure(theme)}`).toContain(": null");
      }
    }
  });
});

describe("theme registry items", () => {
  const items = themeItems();

  test("one item per base and per accent, all registry:theme", () => {
    expect(items.map((item) => item.name)).toEqual([
      ...BASE_NAMES.map((name) => `theme-${name}`),
      ...ACCENT_NAMES.map((name) => `theme-accent-${name}`),
    ]);
    for (const item of items) expect(item.type).toBe("registry:theme");
  });

  test("a base item carries every token; an accent item only its own", () => {
    for (const name of BASE_NAMES) {
      const item = baseItem(name);
      expect(Object.keys(item.cssVars.light).sort()).toEqual([...THEME_TOKENS].sort());
      expect(item.cssVars.theme).toBeDefined();
    }
    for (const name of ACCENT_NAMES) {
      const item = accentItem(name);
      expect(Object.keys(item.cssVars.light).sort()).toEqual([...ACCENT_TOKENS].sort());
      expect(Object.keys(item.cssVars.dark).sort()).toEqual([...ACCENT_TOKENS].sort());
      expect(item.cssVars.theme).toBeUndefined();
    }
  });

  test("a base item and an accent item installed together are what the generator makes", () => {
    for (const base of BASE_NAMES) {
      for (const accent of ACCENT_NAMES) {
        const generated = generateTheme({
          base: { kind: "palette", name: base },
          accent: { kind: "palette", name: accent },
        });
        const merged = {
          light: { ...baseItem(base).cssVars.light, ...accentItem(accent).cssVars.light },
          dark: { ...baseItem(base).cssVars.dark, ...accentItem(accent).cssVars.dark },
        };
        expect(merged.light).toEqual(generated.light);
        expect(merged.dark).toEqual(generated.dark);
      }
    }
  });

  test("the custom item is a full theme", () => {
    const item = customItem({
      base: { kind: "tint", hue: 200, chroma: 0.02 },
      accent: { kind: "custom", color: "#e11d48" },
    });
    expect(Object.keys(item.cssVars.light).sort()).toEqual([...THEME_TOKENS].sort());
  });
});

describe("theme CSS output", () => {
  const theme = generateTheme(DEFAULT_CHOICE);

  test("has both modes and the added Tailwind variables", () => {
    const css = themeCss(theme);
    expect(css).toContain(":root {");
    expect(css).toContain(".dark {");
    expect(css).toContain("@theme inline {");
    expect(css).toContain("--color-danger: var(--danger);");
    expect(css).toContain("--border-strong: oklch(0.58 0 0);");
  });

  test("hex, rgb and hsl write the same colors in the other formats", () => {
    expect(formatColor("oklch(1 0 0)", "hex")).toBe("#ffffff");
    expect(formatColor("oklch(1 0 0)", "rgb")).toBe("rgb(255 255 255)");
    expect(formatColor("oklch(0 0 0)", "hsl")).toBe("hsl(0 0% 0%)");
    expect(themeCss(theme, "hex")).not.toContain("oklch(");
  });
});

describe("theme choice in a query", () => {
  const choices: ThemeChoice[] = [
    DEFAULT_CHOICE,
    { base: { kind: "palette", name: "zinc" }, accent: { kind: "palette", name: "blue" } },
    {
      base: { kind: "tint", hue: 120, chroma: 0.02 },
      accent: { kind: "custom", color: "#e11d48" },
    },
  ];

  test("a choice goes to a query and comes back the same", () => {
    for (const choice of choices) {
      const back = paramsToChoice(choiceToParams(choice));
      expect(back).toEqual({ ok: true, choice });
    }
  });

  test("an empty query is the default", () => {
    expect(paramsToChoice(new URLSearchParams())).toEqual({ ok: true, choice: DEFAULT_CHOICE });
  });

  test("anything that is not valid is an error", () => {
    for (const query of [
      "base=nope",
      "accent=nope",
      "base=custom&hue=400&tint=0.01",
      "base=custom&hue=10&tint=0.5",
      "base=custom&hue=abc&tint=0.01",
      "accent=custom&color=zzzzzz",
      "accent=custom",
    ]) {
      expect(paramsToChoice(new URLSearchParams(query)).ok).toBe(false);
    }
  });
});

describe("tailwind palettes", () => {
  test("every palette has all eleven steps, lighter to darker", () => {
    for (const name of [...BASE_NAMES, ...ACCENT_NAMES]) {
      const scale = paletteScale(name);
      const lightness = TAILWIND_STEPS.map((step) => scale[step].l);
      expect(lightness).toEqual([...lightness].sort((a, b) => b - a));
    }
  });

  test("hex round trips", () => {
    for (const hex of ["#2563eb", "#e11d48", "#10b981"]) expect(toHex(parseHex(hex)!)).toBe(hex);
  });
});

// The docs site draws on the shipped theme as a consumer does: it may add tokens of its own, named
// --site-*, but never redefine a token the registry ships (the roles, the --ok-* foundation).
describe("theme generator: the site does not redefine the theme", () => {
  const names = (css: string) =>
    new Set([...css.matchAll(/(?:^|[\s;{])(--[\w-]+)\s*:/g)].map((m) => m[1]!));

  // A component scope may set a shipped token for its own subtree; the page-wide scopes, where a
  // theme lives, may not.
  test("the site's :root and .dark declare no shipped token", async () => {
    const shipped = new Set<string>(THEME_TOKENS.map((name) => `--${name}`));
    for (const file of readdirSync(join(shippedRoot, "styles")).filter((f) => f.endsWith(".css"))) {
      for (const name of names(await Bun.file(join(shippedRoot, "styles", file)).text())) {
        shipped.add(name);
      }
    }
    const nodes = parseCss(await Bun.file(join(root, "app", "globals.css")).text());
    for (const scope of [":root", ".dark"]) {
      const declared = Object.keys(declarations(findRule(nodes, scope)));
      expect(declared.filter((name) => shipped.has(name))).toEqual([]);
    }
  });

  test("the site's code tokens are site-only and named --site-*", async () => {
    const css = await Bun.file(join(root, "app", "globals.css")).text();
    expect(css).not.toMatch(/--code-(foreground|background)/);
    expect(css).toContain("--site-code-foreground");
  });
});
