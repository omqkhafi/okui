// SPDX-License-Identifier: Apache-2.0
// The Tailwind palettes the preview settings offer, each as the hex of its 500 step for the dot
// beside its name. The settings sheet is on every page, so it must not load the whole color table;
// tests/unit/preview-colors.test.ts holds these equal to the palettes and to the generator's lists.
export const BASE_HEX = {
  neutral: "#737373",
  stone: "#79716b",
  zinc: "#71717b",
  slate: "#62748e",
  gray: "#6a7282",
  mauve: "#79697b",
  olive: "#7c7c67",
  mist: "#67787c",
  taupe: "#7c6d67",
} as const;

export const ACCENT_HEX = {
  red: "#fb2c36",
  orange: "#ff6900",
  amber: "#fe9a00",
  yellow: "#f0b100",
  lime: "#7ccf00",
  green: "#00c950",
  emerald: "#00bc7d",
  teal: "#00bba7",
  cyan: "#00b8db",
  sky: "#00a6f4",
  blue: "#2b7fff",
  indigo: "#615fff",
  violet: "#8e51ff",
  purple: "#ad46ff",
  fuchsia: "#e12afb",
  pink: "#f6339a",
  rose: "#ff2056",
} as const;

export type PreviewBase = keyof typeof BASE_HEX;
export type PreviewAccent = keyof typeof ACCENT_HEX;
export const PREVIEW_BASES = Object.keys(BASE_HEX) as PreviewBase[];
export const PREVIEW_ACCENTS = Object.keys(ACCENT_HEX) as PreviewAccent[];
