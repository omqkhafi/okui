// SPDX-License-Identifier: Apache-2.0
// Color math for the docs site and the theme generator: OKLCH to the formats people paste (hex, rgb,
// hsl), the other way from hex, WCAG contrast, and gamut clamping. No dependency: the matrices are
// Björn Ottosson's OKLab and the sRGB transfer function.

export type Oklch = { l: number; c: number; h: number };
export type Rgb = [number, number, number];

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function linearUnclamped({ l, c, h }: Oklch): Rgb {
  const a = c * Math.cos(rad(h));
  const b = c * Math.sin(rad(h));
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

const encode = (channel: number) =>
  channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055;
const decode = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

/** Whether the color fits in sRGB, with a little slack for rounding. */
export function inGamut(color: Oklch): boolean {
  return linearUnclamped(color).every((channel) => channel >= -0.0005 && channel <= 1.0005);
}

/** The color with its chroma lowered until it fits in sRGB. Lightness and hue are kept. */
export function toGamut(color: Oklch): Oklch {
  if (inGamut(color)) return color;
  let low = 0;
  let high = color.c;
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    if (inGamut({ ...color, c: mid })) low = mid;
    else high = mid;
  }
  return { ...color, c: low };
}

/** Gamma-encoded sRGB, each channel 0 to 1. */
export function toSrgb(color: Oklch): Rgb {
  return linearUnclamped(color).map((channel) => encode(clamp01(channel))) as Rgb;
}

const byte = (channel: number) => Math.round(clamp01(channel) * 255);

export function toHex(color: Oklch): string {
  return `#${toSrgb(color)
    .map((channel) => byte(channel).toString(16).padStart(2, "0"))
    .join("")}`;
}

export function toRgbString(color: Oklch): string {
  const [r, g, b] = toSrgb(color).map(byte);
  return `rgb(${r} ${g} ${b})`;
}

export function toHslString(color: Oklch): string {
  const [r, g, b] = toSrgb(color) as Rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;
  const delta = max - min;
  let hue = 0;
  let saturation = 0;
  if (delta > 0.002) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return `hsl(${Math.round(hue)} ${Math.round(saturation * 100)}% ${Math.round(lightness * 100)}%)`;
}

const trim = (value: number, digits: number) => String(Number(value.toFixed(digits)));

/** `oklch(0.145 0 0)`: the form the theme files use, opaque, three numbers. */
export function toOklchString({ l, c, h }: Oklch): string {
  return `oklch(${trim(l, 3)} ${trim(c, 3)} ${c < 0.0005 ? "0" : trim(h, 2)})`;
}

export function parseOklchString(value: string): Oklch | null {
  const match = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+(none|[\d.]+)\s*\)$/.exec(value.trim());
  if (!match) return null;
  return {
    l: Number(match[1]) / (match[2] ? 100 : 1),
    c: Number(match[3]),
    h: match[4] === "none" ? 0 : Number(match[4]),
  };
}

/** `#rgb` or `#rrggbb` to OKLCH; null for anything else. */
export function parseHex(value: string): Oklch | null {
  const match = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(value.trim());
  if (!match) return null;
  let hex = match[1]!;
  if (hex.length === 3) hex = [...hex].map((char) => char + char).join("");
  const [r, g, b] = [0, 2, 4].map((at) => decode(parseInt(hex.slice(at, at + 2), 16) / 255)) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(a, bb);
  const hue = chroma < 1e-4 ? 0 : (Math.atan2(bb, a) * 180) / Math.PI;
  return { l: lightness, c: chroma, h: hue < 0 ? hue + 360 : hue };
}

export function luminance(color: Oklch): number {
  const [r, g, b] = linearUnclamped(color).map(clamp01) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1 to 21. */
export function contrastRatio(a: Oklch, b: Oklch): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
