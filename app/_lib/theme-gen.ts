// SPDX-License-Identifier: Apache-2.0
// The theme generator. A theme is a base color (the grays of every surface, border and text) and an
// accent (the primary color, the focus ring and the charts). The base can be any Tailwind gray or a
// tint of your own; the accent can be any Tailwind color or a color of your own. Each role keeps the
// lightness it has in the neutral theme and takes its chroma and hue from the base, so the neutral
// theme comes out exactly as shipped. Colors that must be read or seen are then nudged until they
// pass the contrast the theme promises: 4.5:1 for text, 3:1 for the focus ring and the border of a
// control, each fitted a little past the promise. Nothing here depends on the DOM, so the docs site,
// the registry build, the route that serves custom themes and the tests all call it.
//
// The light theme is layered, as the dark one is: a surface that is raised (a card, a menu) is
// lighter than the page it stands on, and a field fill is darker than both, so the three read apart
// even where there is no edge. The steps, in lightness, are the page 0.98, a raised surface 1, the
// secondary fill 0.95, the muted and accent fill 0.935, the hairline 0.91. A hairline only decorates:
// what a control must show (its edge, the focus ring) is border-strong and ring, never border.
import {
  contrastRatio,
  parseHex,
  parseOklchString,
  toGamut,
  toHex,
  toHslString,
  toOklchString,
  toRgbString,
  type Oklch,
} from "./color";
import {
  ACCENT_NAMES,
  BASE_NAMES,
  colorScale,
  isAccentName,
  isBaseName,
  paletteScale,
  tintScale,
  type AccentName,
  type BaseName,
  type Scale,
  type TailwindStep,
} from "./palettes";

export type BaseChoice =
  | { kind: "palette"; name: BaseName }
  | { kind: "tint"; hue: number; chroma: number };
export type AccentChoice =
  | { kind: "base" }
  | { kind: "palette"; name: AccentName }
  | { kind: "custom"; color: string };
export type ThemeChoice = { base: BaseChoice; accent: AccentChoice };

/** Token name (no leading dashes) to a CSS color. */
export type Tokens = Record<string, string>;
export type Theme = { light: Tokens; dark: Tokens };

type Source = TailwindStep | "white";
// [lightness in light, step of the base it takes chroma and hue from, the same for dark]
type Role = readonly [number, Source, number, Source];

// The lightness of each role is the neutral theme's. The step says which step of the base lends its
// chroma and hue, so a tinted base looks tinted where the neutral one is gray.
const ROLES: Record<string, Role> = {
  background: [0.98, 50, 0.145, 950],
  foreground: [0.145, 950, 0.985, 50],
  card: [1, "white", 0.205, 900],
  "card-foreground": [0.145, 950, 0.985, 50],
  popover: [1, "white", 0.205, 900],
  "popover-foreground": [0.145, 950, 0.985, 50],
  primary: [0.205, 900, 0.922, 200],
  "primary-foreground": [0.985, 50, 0.205, 900],
  secondary: [0.95, 200, 0.269, 800],
  "secondary-foreground": [0.205, 900, 0.985, 50],
  muted: [0.935, 200, 0.269, 800],
  "muted-foreground": [0.47, 500, 0.708, 400],
  accent: [0.935, 200, 0.269, 800],
  "accent-foreground": [0.205, 900, 0.985, 50],
  border: [0.91, 200, 0.3, 800],
  "border-strong": [0.58, 400, 0.58, 500],
  input: [0.91, 200, 0.33, 700],
  ring: [0.58, 400, 0.65, 400],
  "chart-1": [0.87, 300, 0.87, 300],
  "chart-2": [0.556, 500, 0.556, 500],
  "chart-3": [0.439, 600, 0.439, 600],
  "chart-4": [0.371, 700, 0.371, 700],
  "chart-5": [0.269, 800, 0.269, 800],
  sidebar: [0.96, 100, 0.205, 900],
  "sidebar-foreground": [0.145, 950, 0.985, 50],
  "sidebar-primary": [0.205, 900, 0.922, 200],
  "sidebar-primary-foreground": [0.985, 50, 0.205, 900],
  "sidebar-accent": [0.93, 200, 0.269, 800],
  "sidebar-accent-foreground": [0.205, 900, 0.985, 50],
  "sidebar-border": [0.91, 200, 0.3, 800],
  "sidebar-ring": [0.58, 400, 0.65, 400],
  // The color shadows are cast in: a dark of the base, never black, so a shadow is a deeper patch of
  // the surface under it. In dark it is darker than the page, which is all it has to be.
  "shadow-ink": [0.21, 900, 0.1, 950],
};

// Status colors do not follow the base or the accent: a red that means "danger" stays that red.
const STATUS: Record<"light" | "dark", Tokens> = {
  light: {
    destructive: "oklch(0.48 0.16 27)",
    success: "oklch(0.49 0.12 150)",
    "success-foreground": "oklch(0.985 0 0)",
    warning: "oklch(0.5 0.1 70)",
    "warning-foreground": "oklch(0.985 0 0)",
    info: "oklch(0.5 0.12 245)",
    "info-foreground": "oklch(0.985 0 0)",
    danger: "oklch(0.48 0.16 27)",
    "danger-foreground": "oklch(0.985 0 0)",
  },
  dark: {
    destructive: "oklch(0.72 0.16 25)",
    success: "oklch(0.75 0.14 150)",
    "success-foreground": "oklch(0.145 0 0)",
    warning: "oklch(0.8 0.13 80)",
    "warning-foreground": "oklch(0.145 0 0)",
    info: "oklch(0.75 0.11 245)",
    "info-foreground": "oklch(0.145 0 0)",
    danger: "oklch(0.72 0.16 25)",
    "danger-foreground": "oklch(0.145 0 0)",
  },
};

/** The tokens the accent replaces. Everything else comes from the base. */
export const ACCENT_TOKENS = [
  "primary",
  "primary-foreground",
  "ring",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-ring",
] as const;

/** Every token a theme defines, in the order the theme file lists them. */
export const THEME_TOKENS = [
  ...Object.keys(ROLES).slice(0, 14),
  "destructive",
  ...Object.keys(ROLES).slice(14),
  "success",
  "success-foreground",
  "warning",
  "warning-foreground",
  "info",
  "info-foreground",
  "danger",
  "danger-foreground",
] as const;

/** The Tailwind theme variables a theme adds on top of shadcn's, as the theme file lists them. */
export const THEME_INLINE: Tokens = {
  "color-border-strong": "var(--border-strong)",
  "color-success": "var(--success)",
  "color-success-foreground": "var(--success-foreground)",
  "color-warning": "var(--warning)",
  "color-warning-foreground": "var(--warning-foreground)",
  "color-info": "var(--info)",
  "color-info-foreground": "var(--info-foreground)",
  "color-danger": "var(--danger)",
  "color-danger-foreground": "var(--danger-foreground)",
};

// [foreground, background]: text that must read at 4.5:1.
export const TEXT_PAIRS: [string, string][] = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["muted-foreground", "muted"],
  ["muted-foreground", "secondary"],
  ["muted-foreground", "accent"],
  ["foreground", "muted"],
  ["accent-foreground", "accent"],
  ["sidebar-foreground", "sidebar"],
  ["sidebar-primary-foreground", "sidebar-primary"],
  ["sidebar-accent-foreground", "sidebar-accent"],
  ["success-foreground", "success"],
  ["warning-foreground", "warning"],
  ["info-foreground", "info"],
  ["danger-foreground", "danger"],
  ["success", "background"],
  ["warning", "background"],
  ["info", "background"],
  ["danger", "background"],
  ["destructive", "background"],
  ["success", "card"],
  ["warning", "card"],
  ["info", "card"],
  ["danger", "card"],
  ["success", "muted"],
  ["warning", "muted"],
  ["info", "muted"],
  ["danger", "muted"],
  ["destructive", "muted"],
];

// [foreground, background]: marks that must be seen at 3:1.
export const UI_PAIRS: [string, string][] = [
  ["ring", "background"],
  ["ring", "card"],
  ["ring", "muted"],
  ["sidebar-ring", "sidebar"],
  ["border-strong", "background"],
  ["border-strong", "card"],
  ["border-strong", "muted"],
  ["border-strong", "secondary"],
];

export const TEXT_CONTRAST = 4.5;
export const UI_CONTRAST = 3;
// The accent is fitted to a little more than the promise, so rounding to three decimals and a base
// with a little chroma never take it under. The grays and the tones are placed with a larger margin
// in the roles themselves (muted text about 5:1 on its darkest surface, border-strong about 3.5:1),
// and the fit only moves what still falls short.
const TEXT_TARGET = 4.6;
const UI_TARGET = 3.1;
// How far, in hundredths of lightness, a light primary may darken to keep white text on it.
const WHITE_TEXT_DARKENING = 8;

// The surfaces and the near-black and near-white the accent is fitted against. They are the
// neutral theme's, not the base's, so an accent is the same whichever base it is installed on.
const LIGHT_SURFACE: Oklch = { l: 1, c: 0, h: 0 };
const DARK_SURFACE: Oklch = { l: 0.145, c: 0, h: 0 };
const NEAR_WHITE: Oklch = { l: 0.985, c: 0, h: 0 };
const NEAR_BLACK: Oklch = { l: 0.145, c: 0, h: 0 };
// The darkest surface a light control stands on: the muted fill, which is below the page and the card.
const LIGHT_MUTED: Oklch = { l: 0.935, c: 0, h: 0 };
const DARK_MUTED: Oklch = { l: 0.269, c: 0, h: 0 };
const DARK_CARD: Oklch = { l: 0.205, c: 0, h: 0 };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const parse = (value: string): Oklch => {
  const color = parseOklchString(value);
  if (!color) throw new Error(`not an oklch() color: ${value}`);
  return color;
};
const withLightness = (color: Oklch, l: number): Oklch => toGamut({ ...color, l: clamp(l, 0, 1) });
// The string a token is stored as; checks always read it back, so they see what a browser sees.
const stored = (color: Oklch) => toOklchString(color);
const seen = (color: Oklch) => parse(stored(color));

export function baseScale(base: BaseChoice): Scale {
  return base.kind === "palette" ? paletteScale(base.name) : tintScale(base.hue, base.chroma);
}

export function accentScale(accent: Exclude<AccentChoice, { kind: "base" }>): Scale {
  if (accent.kind === "palette") return paletteScale(accent.name);
  const color = parseHex(accent.color);
  if (!color) throw new Error(`not a hex color: ${accent.color}`);
  return colorScale(color);
}

function roleColor(scale: Scale, l: number, source: Source): Oklch {
  if (source === "white") return { l, c: 0, h: 0 };
  const step = scale[source];
  return toGamut({ l, c: step.c, h: step.h });
}

/** Moves `fg` away from `backgrounds` until it reaches `ratio` against every one of them. */
function nudge(tokens: Tokens, fg: string, backgrounds: string[], ratio: number): void {
  let color = parse(tokens[fg]!);
  const reference = backgrounds.map((name) => parse(tokens[name]!));
  const lighter = reference.reduce((sum, bg) => sum + bg.l, 0) / reference.length < color.l;
  for (let i = 0; i < 250; i++) {
    const worst = Math.min(...reference.map((bg) => contrastRatio(seen(color), bg)));
    if (worst >= ratio) break;
    const next = withLightness(color, color.l + (lighter ? 0.004 : -0.004));
    if (next.l === color.l) break;
    color = next;
  }
  tokens[fg] = stored(color);
}

/** Brings every text and mark of the theme up to its contrast; a theme that already passes is untouched. */
function harden(tokens: Tokens): void {
  for (const [fg, bg] of TEXT_PAIRS) nudge(tokens, fg, [bg], TEXT_TARGET);
  const grouped = new Map<string, string[]>();
  for (const [fg, bg] of UI_PAIRS) grouped.set(fg, [...(grouped.get(fg) ?? []), bg]);
  for (const [fg, backgrounds] of grouped) nudge(tokens, fg, backgrounds, UI_TARGET);
}

function baseTokens(scale: Scale, mode: "light" | "dark"): Tokens {
  const tokens: Tokens = {};
  for (const [name, [lightL, lightSource, darkL, darkSource]] of Object.entries(ROLES)) {
    tokens[name] =
      mode === "light"
        ? stored(roleColor(scale, lightL, lightSource))
        : stored(roleColor(scale, darkL, darkSource));
  }
  Object.assign(tokens, STATUS[mode]);
  return Object.fromEntries(THEME_TOKENS.map((name) => [name, tokens[name]!]));
}

type Fit = { color: Oklch; foreground: Oklch };

// The primary color: as near the scale's step as the contrast allows. It must read against the
// near-white or the near-black text it carries (4.5:1) and stand out from the page (3:1); of the
// two texts, the one that reads better is used.
function fitPrimary(start: Oklch, mode: "light" | "dark"): Fit {
  const surface = mode === "light" ? LIGHT_SURFACE : DARK_SURFACE;
  // In light mode a saturated color reads best with white text, so a little darkening is tried
  // first. A color that needs more than that, like yellow, keeps its brightness and takes dark text.
  if (mode === "light") {
    for (let step = 0; step <= WHITE_TEXT_DARKENING; step++) {
      const candidate = withLightness(start, start.l - step * 0.01);
      if (
        contrastRatio(NEAR_WHITE, seen(candidate)) >= TEXT_TARGET &&
        contrastRatio(seen(candidate), surface) >= UI_TARGET
      ) {
        return { color: candidate, foreground: NEAR_WHITE };
      }
    }
  }
  let color = start;
  for (let i = 0; i < 150; i++) {
    const withLight = contrastRatio(NEAR_WHITE, seen(color));
    const withDark = contrastRatio(NEAR_BLACK, seen(color));
    const foreground = withLight >= withDark ? NEAR_WHITE : NEAR_BLACK;
    const edge = contrastRatio(seen(color), surface);
    if (Math.max(withLight, withDark) >= TEXT_TARGET && edge >= UI_TARGET) {
      return { color, foreground };
    }
    const away = mode === "light" ? -1 : 1;
    const direction = edge < UI_TARGET ? away : foreground === NEAR_WHITE ? -1 : 1;
    const next = withLightness(color, color.l + direction * 0.01);
    if (next.l === color.l) break;
    color = next;
  }
  return { color, foreground: NEAR_WHITE };
}

// The focus ring of the accent: it moves away from the surfaces until it is seen on all of them.
function fitRing(start: Oklch, mode: "light" | "dark"): Oklch {
  const surfaces =
    mode === "light" ? [LIGHT_SURFACE, LIGHT_MUTED] : [DARK_SURFACE, DARK_CARD, DARK_MUTED];
  let color = start;
  for (let i = 0; i < 150; i++) {
    if (Math.min(...surfaces.map((s) => contrastRatio(seen(color), s))) >= UI_TARGET) return color;
    const next = withLightness(color, color.l + (mode === "light" ? -0.01 : 0.01));
    if (next.l === color.l) break;
    color = next;
  }
  return color;
}

export type AccentResult = { light: Tokens; dark: Tokens; adjusted: boolean };

/** The tokens an accent replaces, in light and dark. `adjusted` is true when a color of your own had to move for contrast. */
export function accentTokens(accent: Exclude<AccentChoice, { kind: "base" }>): AccentResult {
  const scale = accentScale(accent);
  const light = fitPrimary(scale[600], "light");
  const dark = fitPrimary(scale[500], "dark");
  const build = (fit: Fit, ring: Oklch): Tokens => ({
    primary: stored(fit.color),
    "primary-foreground": stored(fit.foreground),
    ring: stored(ring),
    "chart-1": stored(scale[300]),
    "chart-2": stored(scale[400]),
    "chart-3": stored(scale[500]),
    "chart-4": stored(scale[600]),
    "chart-5": stored(scale[700]),
    "sidebar-primary": stored(fit.color),
    "sidebar-primary-foreground": stored(fit.foreground),
    "sidebar-ring": stored(ring),
  });
  const adjusted =
    Math.abs(light.color.l - scale[600].l) > 0.005 || Math.abs(dark.color.l - scale[500].l) > 0.005;
  return {
    light: build(light, fitRing(scale[500], "light")),
    dark: build(dark, fitRing(scale[400], "dark")),
    adjusted,
  };
}

/** The tokens of a base on its own: the neutral-primary theme of that gray. */
export function baseTheme(base: BaseChoice): Theme {
  const scale = baseScale(base);
  const light = baseTokens(scale, "light");
  const dark = baseTokens(scale, "dark");
  harden(light);
  harden(dark);
  return { light, dark };
}

export type Generated = Theme & { adjusted: boolean };

export function generateTheme({ base, accent }: ThemeChoice): Generated {
  const theme = baseTheme(base);
  let adjusted = false;
  if (accent.kind !== "base") {
    const result = accentTokens(accent);
    Object.assign(theme.light, result.light);
    Object.assign(theme.dark, result.dark);
    adjusted = result.adjusted;
    // A preset base and accent already pass. A base tint of your own can need a last nudge.
    if (base.kind === "tint") {
      harden(theme.light);
      harden(theme.dark);
    }
  }
  return { ...theme, adjusted };
}

// Output ------------------------------------------------------------------------------------------

export const COLOR_FORMATS = ["oklch", "hex", "rgb", "hsl"] as const;
export type ColorFormat = (typeof COLOR_FORMATS)[number];

/** A token value in another color format. */
export function formatColor(value: string, format: ColorFormat): string {
  if (format === "oklch") return value;
  const color = parse(value);
  if (format === "hex") return toHex(color);
  if (format === "rgb") return toRgbString(color);
  return toHslString(color);
}

const declarations = (tokens: Tokens, format: ColorFormat, only?: readonly string[]) =>
  (only ?? THEME_TOKENS)
    .filter((name) => tokens[name] !== undefined)
    .map((name) => `  --${name}: ${formatColor(tokens[name]!, format)};`)
    .join("\n");

/** The CSS to paste into a stylesheet: both modes, and the Tailwind variables for the added tokens. */
export function themeCss(theme: Theme, format: ColorFormat = "oklch"): string {
  const inline = Object.entries(THEME_INLINE)
    .map(([name, value]) => `  --${name}: ${value};`)
    .join("\n");
  return [
    `:root {\n${declarations(theme.light, format)}\n}`,
    `.dark {\n${declarations(theme.dark, format)}\n}`,
    `@theme inline {\n${inline}\n}`,
  ].join("\n\n");
}

// Registry items ----------------------------------------------------------------------------------

export type ThemeItem = {
  name: string;
  type: "registry:theme";
  title: string;
  description: string;
  meta: { license: "Apache-2.0" };
  cssVars: { theme?: Tokens; light: Tokens; dark: Tokens };
};

const capital = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

export function baseItemName(name: BaseName) {
  return `theme-${name}`;
}
export function accentItemName(name: AccentName) {
  return `theme-accent-${name}`;
}

/** The registry item of a base: every token, with the Tailwind variables for the added ones. */
export function baseItem(name: BaseName): ThemeItem {
  const theme = baseTheme({ kind: "palette", name });
  return {
    name: baseItemName(name),
    type: "registry:theme",
    title: `${capital(name)} theme`,
    description:
      name === "neutral"
        ? "Opt-in achromatic light and dark colors with border-strong and status colors."
        : `Opt-in light and dark colors tinted with Tailwind's ${name}, with border-strong and status colors.`,
    meta: { license: "Apache-2.0" },
    cssVars: { theme: THEME_INLINE, light: theme.light, dark: theme.dark },
  };
}

/** The registry item of an accent: only the tokens it replaces. Install it after a base. */
export function accentItem(name: AccentName): ThemeItem {
  const tokens = accentTokens({ kind: "palette", name });
  return {
    name: accentItemName(name),
    type: "registry:theme",
    title: `${capital(name)} accent`,
    description: `Sets the primary, focus ring, chart and sidebar-primary colors to Tailwind's ${name}. Install it after a base theme.`,
    meta: { license: "Apache-2.0" },
    cssVars: { light: tokens.light, dark: tokens.dark },
  };
}

/** Every theme item the registry ships, bases first. */
export function themeItems(): ThemeItem[] {
  return [...BASE_NAMES.map(baseItem), ...ACCENT_NAMES.map(accentItem)];
}

/** One item for a custom choice: the full theme, as the route `/r/theme` serves it. */
export function customItem(choice: ThemeChoice): ThemeItem {
  const theme = generateTheme(choice);
  return {
    name: "theme-custom",
    type: "registry:theme",
    title: "Custom theme",
    description: "A theme made with the OKUI theme generator.",
    meta: { license: "Apache-2.0" },
    cssVars: { theme: THEME_INLINE, light: theme.light, dark: theme.dark },
  };
}

// The choice as a query string, and back --------------------------------------------------------

const HUE_MAX = 360;
const CHROMA_MAX = 0.04;

/** The choice as the query the generator page and the `/r/theme` route share. */
export function choiceToParams(choice: ThemeChoice): URLSearchParams {
  const params = new URLSearchParams();
  if (choice.base.kind === "palette") params.set("base", choice.base.name);
  else {
    params.set("base", "custom");
    params.set("hue", String(Math.round(choice.base.hue)));
    params.set("tint", String(Number(choice.base.chroma.toFixed(3))));
  }
  if (choice.accent.kind === "palette") params.set("accent", choice.accent.name);
  else if (choice.accent.kind === "custom") {
    params.set("accent", "custom");
    params.set("color", choice.accent.color.replace(/^#/, "").toLowerCase());
  }
  return params;
}

export const DEFAULT_CHOICE: ThemeChoice = {
  base: { kind: "palette", name: "neutral" },
  accent: { kind: "base" },
};

/**
 * Reads a choice from a query. Anything missing is the default; anything that is not valid is an
 * error, so a route never serves a theme the caller did not ask for.
 */
export function paramsToChoice(
  params: URLSearchParams,
): { ok: true; choice: ThemeChoice } | { ok: false; error: string } {
  const baseParam = params.get("base") ?? "neutral";
  let base: BaseChoice;
  if (baseParam === "custom") {
    const hue = Number(params.get("hue") ?? "");
    const chroma = Number(params.get("tint") ?? "");
    if (!Number.isFinite(hue) || hue < 0 || hue > HUE_MAX) return bad("hue must be 0 to 360");
    if (!Number.isFinite(chroma) || chroma < 0 || chroma > CHROMA_MAX) {
      return bad(`tint must be 0 to ${CHROMA_MAX}`);
    }
    base = { kind: "tint", hue, chroma };
  } else if (isBaseName(baseParam)) base = { kind: "palette", name: baseParam };
  else return bad(`base must be one of ${BASE_NAMES.join(", ")} or custom`);

  const accentParam = params.get("accent") ?? "base";
  let accent: AccentChoice;
  if (accentParam === "base" || accentParam === "neutral") accent = { kind: "base" };
  else if (accentParam === "custom") {
    const color = params.get("color") ?? "";
    if (!/^[\da-f]{3}$|^[\da-f]{6}$/i.test(color)) return bad("color must be a hex color");
    accent = { kind: "custom", color: `#${color.toLowerCase()}` };
  } else if (isAccentName(accentParam)) accent = { kind: "palette", name: accentParam };
  else return bad(`accent must be one of ${ACCENT_NAMES.join(", ")}, base or custom`);

  return { ok: true, choice: { base, accent } };
}

function bad(error: string) {
  return { ok: false, error } as const;
}
