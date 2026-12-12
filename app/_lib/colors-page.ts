// SPDX-License-Identifier: Apache-2.0
// What the Colors page shows for one color: its value in the chosen format, the text that copies a
// whole palette, and how it reads against white and black. Pure, so a test can hold the numbers.
import { contrastRatio, toHex, toHslString, toOklchString, toRgbString, type Oklch } from "./color";
import {
  PALETTE_GROUPS,
  paletteScale,
  TAILWIND_STEPS,
  type PaletteGroup,
  type PaletteName,
  type TailwindStep,
} from "./palettes";

/** The two parts of the page: the neutrals (plain, then tinted) and the chromatic colors. */
export const COLOR_PARTS = ["neutrals", "colors"] as const;
export type ColorsPart = (typeof COLOR_PARTS)[number];

/** The families of a part, in page order. A single palette group is accepted too. */
export function partNames(part: ColorsPart | PaletteGroup): readonly PaletteName[] {
  const of = (...groups: PaletteGroup[]) =>
    PALETTE_GROUPS.filter((entry) => groups.includes(entry.group)).flatMap((entry) => entry.names);
  if (part === "neutrals") return of("neutral", "tinted");
  if (part === "colors") return of("color");
  return of(part);
}

export const COLOR_FORMATS = ["oklch", "hex", "rgb", "hsl", "var", "class"] as const;
export type ColorFormat = (typeof COLOR_FORMATS)[number];
export const DEFAULT_COLOR_FORMAT: ColorFormat = "oklch";

export const isColorFormat = (value: unknown): value is ColorFormat =>
  (COLOR_FORMATS as readonly unknown[]).includes(value);

/** One step of a palette in a format: a color, a CSS variable or a Tailwind class. */
export function colorValue(name: PaletteName, step: TailwindStep, format: ColorFormat): string {
  if (format === "var") return `var(--color-${name}-${step})`;
  if (format === "class") return `bg-${name}-${step}`;
  const color = paletteScale(name)[step];
  if (format === "hex") return toHex(color);
  if (format === "rgb") return toRgbString(color);
  if (format === "hsl") return toHslString(color);
  return toOklchString(color);
}

/**
 * What "copy palette" puts on the clipboard: a block of declarations for the color formats, and
 * the variables or classes themselves, one per line, for the other two.
 */
export function paletteText(name: PaletteName, format: ColorFormat): string {
  return TAILWIND_STEPS.map((step) => {
    const value = colorValue(name, step, format);
    return format === "var" || format === "class" ? value : `--color-${name}-${step}: ${value};`;
  }).join("\n");
}

const WHITE: Oklch = { l: 1, c: 0, h: 0 };
const BLACK: Oklch = { l: 0, c: 0, h: 0 };

/** The contrast of a step on white and on black, to two decimals, and which of them reads better. */
export function colorContrast(name: PaletteName, step: TailwindStep) {
  const color = paletteScale(name)[step];
  const white = Math.round(contrastRatio(color, WHITE) * 100) / 100;
  const black = Math.round(contrastRatio(color, BLACK) * 100) / 100;
  return { white, black, text: white >= black ? ("white" as const) : ("black" as const) };
}

/** WCAG AA for normal text. */
export const AA = 4.5;
/** WCAG AAA for normal text. */
export const AAA = 7;
/** WCAG AA for large text (and for the parts of a control). */
export const AA_LARGE = 3;

export type WcagLevel = "aaa" | "aa" | "large" | "fail";

/** What a contrast ratio reaches: AAA at 7:1, AA at 4.5:1, AA for large text only at 3:1, else it fails. */
export function wcagLevel(ratio: number): WcagLevel {
  if (ratio >= AAA) return "aaa";
  if (ratio >= AA) return "aa";
  if (ratio >= AA_LARGE) return "large";
  return "fail";
}

export const capital = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

/** A message with `{name}` style slots filled in. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
