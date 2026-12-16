// SPDX-License-Identifier: Apache-2.0

// The status tone recipe: how Badge, Alert, Announcement Bar, Marker and Meter say neutral, info,
// success, warning and danger, so a tone looks alike wherever it appears.
//
// A tone has two fills and nothing else (rules 4 and 5 of docs/design-system.md):
//
// - soft: the lightest step of the fill (`--ok-fill-1`, a wash of the text color) with the color of
//   the tone as ink, for a small thing such as a badge. `wash` is the same fill with the text color
//   as ink and the tone left to the icon, for a large surface such as an alert or a bar. The step is
//   the lightest because the tone colors of a theme meet 4.5:1 on the page and lose a little on a
//   darker step.
// - solid: the color of the tone as the fill, with its paired `*-foreground` on it.
//
// Both are built from the semantic color roles (`--info`, `--success`, `--warning`, `--danger` and
// their foregrounds) and the fill steps. There is no `color-mix()` and no opacity on a color, so a
// theme or an accent that changes a role changes every tone with it, and the pairs keep the contrast
// the theme gives them. The look of a state (hover, press, focus) is the component's own.
//
// High contrast mode drops fills, so a soft or solid surface gets an edge back there.
//
// Class names are written out in full: Tailwind finds classes by reading the source, so a name
// built from pieces would never be generated.

export type Tone = "neutral" | "info" | "success" | "warning" | "destructive";
export type ToneFill = "soft" | "solid";

export type ToneClasses = {
  /** A small surface: the fill step 1, with the tone as its ink. */
  soft: string;
  /** A large surface: the fill step 1, with the text color as its ink (the tone is on the icon). */
  wash: string;
  /** The tone as the fill, with the color that sits on it. */
  solid: string;
  /** The tone as the color of text or an icon on the page or on a soft surface. */
  ink: string;
  /** The color that sits on a solid fill. */
  on: string;
  /** The tone as a fill with nothing on it: a dot, a bar, a meter's fill. */
  fill: string;
  /** A small thing set on a solid surface of the tone: the color that sits on it as the fill. */
  inverse: string;
};

// A fill is gone in high contrast mode, so the surface draws an edge there instead.
const EDGE = "forced-colors:border";
const SOFT = `${EDGE} bg-(--ok-fill-1)`;
const WASH = `${EDGE} bg-(--ok-fill-1) text-foreground`;

export const TONE = {
  // The text color on the page color, so a neutral solid is the inverted one.
  neutral: {
    soft: `${SOFT} text-foreground`,
    wash: WASH,
    solid: `${EDGE} bg-foreground text-background`,
    ink: "text-foreground",
    on: "text-background",
    fill: "bg-foreground",
    inverse: "bg-background text-foreground",
  },
  info: {
    soft: `${SOFT} text-info`,
    wash: WASH,
    solid: `${EDGE} bg-info text-info-foreground`,
    ink: "text-info",
    on: "text-info-foreground",
    fill: "bg-info",
    inverse: "bg-info-foreground text-info",
  },
  success: {
    soft: `${SOFT} text-success`,
    wash: WASH,
    solid: `${EDGE} bg-success text-success-foreground`,
    ink: "text-success",
    on: "text-success-foreground",
    fill: "bg-success",
    inverse: "bg-success-foreground text-success",
  },
  warning: {
    soft: `${SOFT} text-warning`,
    wash: WASH,
    solid: `${EDGE} bg-warning text-warning-foreground`,
    ink: "text-warning",
    on: "text-warning-foreground",
    fill: "bg-warning",
    inverse: "bg-warning-foreground text-warning",
  },
  // `destructive` is the name of the tone in every component's API; its color is the danger role.
  destructive: {
    soft: `${SOFT} text-danger`,
    wash: WASH,
    solid: `${EDGE} bg-danger text-danger-foreground`,
    ink: "text-danger",
    on: "text-danger-foreground",
    fill: "bg-danger",
    inverse: "bg-danger-foreground text-danger",
  },
} as const satisfies Record<Tone, ToneClasses>;
