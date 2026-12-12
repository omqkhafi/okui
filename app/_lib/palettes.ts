// SPDX-License-Identifier: Apache-2.0
// Tailwind's palettes as the docs read them: grouped the way the colors page lists them, and as
// scales (step to OKLCH) the theme generator derives from.
import { toGamut, type Oklch } from "./color";
import { TAILWIND_COLORS, TAILWIND_STEPS, type TailwindStep } from "./tailwind-colors";

export { TAILWIND_STEPS, type TailwindStep };

/** Grays with no tint. */
export const NEUTRAL_PALETTES = ["neutral"] as const;
/** Grays with a little hue. These, with neutral, are the base colors of a theme. */
export const TINTED_PALETTES = [
  "stone",
  "zinc",
  "slate",
  "gray",
  "mauve",
  "olive",
  "mist",
  "taupe",
] as const;
/** Chromatic colors. These are the accent colors of a theme. */
export const COLOR_PALETTES = [
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
] as const;

export const BASE_NAMES = [...NEUTRAL_PALETTES, ...TINTED_PALETTES] as const;
export const ACCENT_NAMES = COLOR_PALETTES;
export const ALL_PALETTES = [...BASE_NAMES, ...COLOR_PALETTES] as const;

export type BaseName = (typeof BASE_NAMES)[number];
export type AccentName = (typeof ACCENT_NAMES)[number];
export type PaletteName = (typeof ALL_PALETTES)[number];
export type PaletteGroup = "neutral" | "tinted" | "color";

export const PALETTE_GROUPS: { group: PaletteGroup; names: readonly PaletteName[] }[] = [
  { group: "neutral", names: NEUTRAL_PALETTES },
  { group: "tinted", names: TINTED_PALETTES },
  { group: "color", names: COLOR_PALETTES },
];

export type Scale = Record<TailwindStep, Oklch>;

export const isBaseName = (value: string): value is BaseName =>
  (BASE_NAMES as readonly string[]).includes(value);
export const isAccentName = (value: string): value is AccentName =>
  (ACCENT_NAMES as readonly string[]).includes(value);

/** The eleven steps of one Tailwind palette as OKLCH colors. */
export function paletteScale(name: PaletteName): Scale {
  const triples = TAILWIND_COLORS[name];
  if (!triples) throw new Error(`unknown palette: ${name}`);
  return Object.fromEntries(
    TAILWIND_STEPS.map((step, index) => {
      const [l, c, h] = triples[index]!;
      return [step, { l, c, h }];
    }),
  ) as Scale;
}

const NEUTRAL_LIGHTNESS = TAILWIND_STEPS.map((_, index) => TAILWIND_COLORS["neutral"]![index]![0]);

/**
 * A gray scale with a tint of your own: the lightness of Tailwind's neutral, a hue you choose, and
 * a chroma that is small at the ends of the scale and largest in the middle, as the tinted
 * palettes of Tailwind are. `chroma` is the middle value; 0.01 is a hint, 0.03 is plain.
 */
export function tintScale(hue: number, chroma: number): Scale {
  const peak = Math.min(0.04, Math.max(0, chroma));
  const profile = [0.15, 0.2, 0.3, 0.5, 0.8, 1, 1, 0.85, 0.7, 0.5, 0.3];
  return Object.fromEntries(
    TAILWIND_STEPS.map((step, index) => [
      step,
      toGamut({ l: NEUTRAL_LIGHTNESS[index]!, c: peak * profile[index]!, h: hue }),
    ]),
  ) as Scale;
}

// How far each step sits from the color, as a share of the way to the lightest (steps above 600)
// or the darkest (steps below), and how much of the chroma each step keeps.
const TOWARD_LIGHT = [1, 0.88, 0.74, 0.58, 0.38, 0.19, 0];
const TOWARD_DARK = [0.3, 0.55, 0.78, 1];
const KEEP_CHROMA = [0.1, 0.2, 0.4, 0.65, 0.85, 1, 1, 0.95, 0.85, 0.7, 0.5];

/**
 * A full scale around a color of your own. Step 600 is the color; lighter steps move toward a
 * near-white and darker ones toward a near-black, keeping the hue.
 */
export function colorScale(color: Oklch): Scale {
  return Object.fromEntries(
    TAILWIND_STEPS.map((step, index) => {
      let l = color.l;
      if (index < 6) l = color.l + (0.975 - color.l) * TOWARD_LIGHT[index]!;
      if (index > 6) l = color.l - (color.l - 0.26) * TOWARD_DARK[index - 7]!;
      return [step, toGamut({ l, c: color.c * KEEP_CHROMA[index]!, h: color.h })];
    }),
  ) as Scale;
}

export function isPaletteName(value: string): value is PaletteName {
  return (ALL_PALETTES as readonly string[]).includes(value);
}
