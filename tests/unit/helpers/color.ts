// SPDX-License-Identifier: Apache-2.0

export type Oklch = { l: number; c: number; h: number };

export function parseOklch(value: string): Oklch {
  const match = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(value.trim());
  if (!match) throw new Error(`not an opaque oklch() color: ${value}`);
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) };
}

function toLinearSrgb({ l, c, h }: Oklch): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channels: [number, number, number] = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  return channels.map((channel) => Math.min(1, Math.max(0, channel))) as [number, number, number];
}

export function luminance(color: Oklch): number {
  const [r, g, b] = toLinearSrgb(color);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(foreground: string, background: string): number {
  const a = luminance(parseOklch(foreground));
  const b = luminance(parseOklch(background));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export type Rgb = [number, number, number];

const encode = (channel: number) =>
  channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055;
const decode = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

// A color as gamma-encoded sRGB, the space a browser blends translucent layers in.
export function toRgb(value: string): Rgb {
  return toLinearSrgb(parseOklch(value)).map(encode) as Rgb;
}

// `top` at `alpha` over `bottom`.
export function over(top: Rgb, bottom: Rgb, alpha: number): Rgb {
  return top.map((channel, i) => channel * alpha + bottom[i]! * (1 - alpha)) as Rgb;
}

function rgbLuminance([r, g, b]: Rgb): number {
  return 0.2126 * decode(r) + 0.7152 * decode(g) + 0.0722 * decode(b);
}

export function rgbContrast(a: Rgb, b: Rgb): number {
  const x = rgbLuminance(a);
  const y = rgbLuminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
