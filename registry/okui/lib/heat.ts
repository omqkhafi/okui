// SPDX-License-Identifier: Apache-2.0

/**
 * The hue a heat color takes. `accent` is the accent of the theme, and `success`, `info`, `warning`
 * and `destructive` are the status colors of the theme, so all of them change with it. `teal` and
 * `rose` are two fixed hues that sit well together, a quieter pair than green and red for a scale
 * that runs both ways. `neutral` has no hue and always shades in gray.
 */
type HeatTone =
  | "accent"
  | "success"
  | "info"
  | "warning"
  | "destructive"
  | "teal"
  | "rose"
  | "neutral";

// The token each tone is drawn from, and how much of it the strongest shade takes. A shade is the
// page's background mixed with the token, so a tone is pale in a light page and deep in a dark one,
// and it never goes past the share where the text color still reads on it.
const HUE = { teal: 190, rose: 10 } as const;

const SOURCE: Record<
  Exclude<HeatTone, "neutral" | "teal" | "rose">,
  { token: string; share: number }
> = {
  accent: { token: "--ring", share: 76 },
  success: { token: "--success", share: 70 },
  info: { token: "--info", share: 70 },
  warning: { token: "--warning", share: 70 },
  destructive: { token: "--destructive", share: 70 },
};

/**
 * A color on the heat ramp, from the page's own background (`level` 0) to a mid tone of the theme's
 * color (`level` 1). `reach` above 1 is for a ring round a cell or a legend end: the color pushed
 * toward the text color, so it stands out from the cell it is drawn round.
 */
function heatColor(level: number, tone: HeatTone, reach = 1): string {
  const share = Math.max(0, Math.min(1, level));
  if (tone === "neutral") {
    const lightness = `calc(l + (0.49 + 0.15 * l - l) * ${(share * reach).toFixed(3)})`;
    return `oklch(from var(--background) ${lightness} 0 0)`;
  }
  if (tone === "teal" || tone === "rose") {
    // A fixed hue at the lightness of the ramp, with the chroma growing along it, so the two hues
    // carry the same weight at every step.
    const lightness = `calc(l + (0.49 + 0.15 * l - l) * ${(share * reach).toFixed(3)})`;
    const chroma = (0.05 + (reach > 1 ? 0.095 : 0.075) * share).toFixed(3);
    return `oklch(from var(--background) ${lightness} ${chroma} ${HUE[tone]})`;
  }
  const { token, share: most } = SOURCE[tone];
  if (reach > 1) return `color-mix(in oklab, var(${token}), var(--foreground) 35%)`;
  const mixed = `color-mix(in oklab, var(--background), var(${token}) ${(share * most).toFixed(1)}%)`;
  // Mixing toward the page keeps the lightness right but drains the color from the pale end, which
  // reads as mud on a dark page. So the chroma is lifted, most at the pale end and not at all at the
  // strong end, which keeps each shade a clear green or red of its own.
  const lift = (1 + 1.4 * (1 - share)).toFixed(2);
  return `oklch(from ${mixed} l calc(c * ${lift}) h)`;
}

/**
 * Where a value falls on the ramp, 0 to 1. Any value other than zero starts well clear of the
 * empty color, so a small one is never a muddy near-black, and the curve gives the small ones more
 * of the range, so the largest do not drown the rest.
 */
function heatLevel(value: number, max: number): number {
  if (value === 0 || max <= 0) return value === 0 ? 0.05 : 0;
  const share = Math.min(1, Math.abs(value) / max);
  return 0.24 + 0.76 * Math.pow(share, 0.75);
}

export { heatColor, heatLevel };
export type { HeatTone };
