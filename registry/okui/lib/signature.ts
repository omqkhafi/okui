// SPDX-License-Identifier: Apache-2.0
// The math behind the Signature Pad, with no DOM and no React: a stroke is a list of timed,
// pressure-tagged points, and what the pad shows and exports is a filled outline whose width
// follows the speed of the hand or the pressure of the pen. Everything here is a pure function,
// so the same strokes give the same shape on the page, in the SVG and in the PNG.

/** The pad's logical width. A pad of any size draws in this space, so strokes scale with it. */
export const SIGNATURE_WIDTH = 600;

/** The logical height of a pad whose width over height is `aspectRatio`. */
export function signatureHeight(aspectRatio: number): number {
  return +(SIGNATURE_WIDTH / (aspectRatio > 0 ? aspectRatio : 1)).toFixed(2);
}

/** Where the baseline sits, as a share of the pad's height. */
export const SIGNATURE_BASELINE = 0.74;

/** One sample of a stroke: x and y in the logical space, ms since the stroke began, pressure 0 to 1. */
export type SignaturePoint = readonly [x: number, y: number, t: number, p: number];

/**
 * One line drawn without lifting the pen. `color` is a named ink (`"ink"`, `"blue"`, ...) or any
 * CSS color; `min` and `max` are the thinnest and the thickest the line gets, in logical units.
 */
export type SignatureStroke = {
  color: string;
  min: number;
  max: number;
  /** A line of one width (`max`), whatever the speed or the pressure. */
  fixed?: boolean;
  points: readonly SignaturePoint[];
};

/**
 * What a signature is: the strokes, and optionally a saved picture under them and a typed name
 * used in place of a drawing. `height` is the logical height of the pad it was made on.
 */
export type SignatureValue = {
  strokes: readonly SignatureStroke[];
  /** A saved signature (a data URL or an address) shown under the ink. */
  image?: string;
  /** A typed name, for a person who cannot draw. */
  typed?: string;
  height?: number;
};

export const EMPTY_SIGNATURE: SignatureValue = Object.freeze({ strokes: [] });

export const SIGNATURE_INKS = ["ink", "blue", "violet", "red"] as const;
export type SignatureInk = (typeof SIGNATURE_INKS)[number];

/** The colors a named ink is exported in. Print inks, so the file reads the same on any page. */
export const SIGNATURE_PRINT_COLORS: Readonly<Record<SignatureInk, string>> = {
  ink: "#111111",
  blue: "#1d3fa8",
  violet: "#5b2a9d",
  red: "#b42318",
};

/** The nib presets: the thinnest and thickest a line gets, in logical units. */
export const SIGNATURE_WIDTHS = {
  fine: { min: 0.7, max: 2.4 },
  medium: { min: 1.2, max: 3.8 },
  bold: { min: 2, max: 6 },
} as const;
export type SignatureWidth = keyof typeof SIGNATURE_WIDTHS;

/** The font of a typed signature. A handwriting face where there is one, any script face after it. */
export const SIGNATURE_FONT =
  '"Snell Roundhand", "Segoe Script", "Brush Script MT", "Apple Chancery", "Lucida Handwriting", cursive';
export const SIGNATURE_TYPED_SIZE = 64;

const isInk = (color: string): color is SignatureInk =>
  (SIGNATURE_INKS as readonly string[]).includes(color);

/** The color a stroke is exported in: the override, a print ink for a named one, or the CSS color itself. */
export function printColor(color: string, override?: string): string {
  if (override) return override;
  return isInk(color) ? SIGNATURE_PRINT_COLORS[color] : color;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const round = (n: number) => +n.toFixed(2);

export function isSignatureEmpty(value: SignatureValue | null | undefined): boolean {
  if (!value) return true;
  return !(value.strokes.length > 0 || value.image || value.typed?.trim());
}

/** The number of strokes drawn. */
export function strokeCount(value: SignatureValue | null | undefined): number {
  return value?.strokes.length ?? 0;
}

/** The distance under which a new point is the same point, so a shaky hand adds no noise. */
export const MIN_POINT_DISTANCE = 0.6;

/** Whether a sample is far enough from the last one to keep. */
export function shouldAddPoint(last: SignaturePoint | undefined, x: number, y: number): boolean {
  if (!last) return true;
  return Math.hypot(x - last[0], y - last[1]) >= MIN_POINT_DISTANCE;
}

/** Pressure of a sample: the pen's, or 0.5 for a pointer that has none (a mouse, a finger). */
export function normalizePressure(pointerType: string, pressure: number): number {
  if (pointerType === "pen" && pressure > 0) return clamp(pressure, 0.01, 1);
  return 0.5;
}

/**
 * Smooths the path with a running average. `smoothing` is 0 (the hand as it is) to 1 (heavily
 * averaged); the last point stays where the pen lifted.
 */
export function smoothPoints(
  points: readonly SignaturePoint[],
  smoothing: number,
): [number, number][] {
  const alpha = 1 - 0.85 * clamp(smoothing, 0, 1);
  const out: [number, number][] = [];
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i]!;
    const prev = out[i - 1];
    out.push(prev ? [prev[0] + (x - prev[0]) * alpha, prev[1] + (y - prev[1]) * alpha] : [x, y]);
  }
  const last = points[points.length - 1];
  if (last && out.length > 1) out[out.length - 1] = [last[0], last[1]];
  return out;
}

// Units per millisecond at which a line is as thin as it gets.
const FAST = 2.4;

/**
 * The width at each point. A slow hand makes a thick line and a fast one a thin line; a pen's
 * pressure sets the width directly. The result is low-pass filtered so the width never jumps.
 */
export function strokeWidths(
  stroke: Pick<SignatureStroke, "min" | "max" | "fixed" | "points">,
  path: readonly (readonly [number, number])[] = stroke.points.map((p) => [p[0], p[1]] as const),
): number[] {
  const { min, max, points } = stroke;
  if (stroke.fixed) return points.map(() => max);
  const pressured = points.some((p) => p[3] !== 0.5);
  const out: number[] = [];
  let width = pressured ? min + (max - min) * (points[0]?.[3] ?? 0.5) : (min + max) / 2;
  for (let i = 0; i < points.length; i++) {
    let target: number;
    if (pressured) {
      target = min + (max - min) * points[i]![3];
    } else if (i === 0) {
      target = width;
    } else {
      const dt = Math.max(points[i]![2] - points[i - 1]![2], 1);
      const speed = Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]) / dt;
      target = max - (max - min) * clamp(speed / FAST, 0, 1);
    }
    width += (target - width) * 0.3;
    out.push(clamp(width, Math.min(min, max), Math.max(min, max)));
  }
  return out;
}

type Sample = [x: number, y: number, w: number];

function dotOutline(x: number, y: number, radius: number): [number, number][] {
  const steps = 18;
  const out: [number, number][] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    out.push([round(x + Math.cos(a) * radius), round(y + Math.sin(a) * radius)]);
  }
  return out;
}

// The centerline as dense samples: quadratic curves through the midpoints of the smoothed points,
// the way a pen on paper rounds its corners, each carrying its width.
function sampleCurve(path: readonly (readonly [number, number])[], widths: number[]): Sample[] {
  const n = path.length;
  const samples: Sample[] = [];
  const mid = (i: number): [number, number] => [
    (path[i]![0] + path[i + 1]![0]) / 2,
    (path[i]![1] + path[i + 1]![1]) / 2,
  ];
  const avg = (i: number) => (widths[i]! + widths[i + 1]!) / 2;
  samples.push([path[0]![0], path[0]![1], widths[0]!]);
  if (n === 2) {
    const len = Math.hypot(path[1]![0] - path[0]![0], path[1]![1] - path[0]![1]);
    const steps = clamp(Math.ceil(len / 2.5), 1, 40);
    for (let s = 1; s <= steps; s++) {
      const u = s / steps;
      samples.push([
        path[0]![0] + (path[1]![0] - path[0]![0]) * u,
        path[0]![1] + (path[1]![1] - path[0]![1]) * u,
        widths[0]! + (widths[1]! - widths[0]!) * u,
      ]);
    }
    return samples;
  }
  for (let i = 1; i <= n - 2; i++) {
    const from: [number, number] = i === 1 ? [path[0]![0], path[0]![1]] : mid(i - 1);
    const to: [number, number] = i === n - 2 ? [path[n - 1]![0], path[n - 1]![1]] : mid(i);
    const control = path[i]!;
    const wFrom = i === 1 ? widths[0]! : avg(i - 1);
    const wTo = i === n - 2 ? widths[n - 1]! : avg(i);
    const len =
      Math.hypot(control[0] - from[0], control[1] - from[1]) +
      Math.hypot(to[0] - control[0], to[1] - control[1]);
    const steps = clamp(Math.ceil(len / 2.5), 1, 40);
    for (let s = 1; s <= steps; s++) {
      const u = s / steps;
      const a = (1 - u) * (1 - u);
      const b = 2 * (1 - u) * u;
      const c = u * u;
      samples.push([
        a * from[0] + b * control[0] + c * to[0],
        a * from[1] + b * control[1] + c * to[1],
        wFrom + (wTo - wFrom) * u,
      ]);
    }
  }
  return samples;
}

/**
 * The closed outline of a stroke: a polygon around the smoothed centerline, as wide as the stroke
 * is at each point, with round ends. A single tap is a dot.
 */
export function strokeOutline(
  stroke: SignatureStroke,
  smoothing = 0.5,
): readonly (readonly [number, number])[] {
  const { points } = stroke;
  if (points.length === 0) return [];
  const path = smoothPoints(points, smoothing);
  const widths = strokeWidths(stroke, path);
  let length = 0;
  for (let i = 1; i < path.length; i++)
    length += Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]);
  if (points.length === 1 || length < 0.5) {
    return dotOutline(path[0]![0], path[0]![1], Math.max(...widths, stroke.max) / 2);
  }
  const samples = sampleCurve(path, widths);
  const sideA: [number, number][] = [];
  const sideB: [number, number][] = [];
  const tangents: number[] = [];
  for (let j = 0; j < samples.length; j++) {
    const a = samples[Math.max(0, j - 1)]!;
    const b = samples[Math.min(samples.length - 1, j + 1)]!;
    let angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (a[0] === b[0] && a[1] === b[1]) angle = tangents[j - 1] ?? 0;
    tangents.push(angle);
    const r = samples[j]![2] / 2;
    const nx = -Math.sin(angle) * r;
    const ny = Math.cos(angle) * r;
    sideA.push([samples[j]![0] + nx, samples[j]![1] + ny]);
    sideB.push([samples[j]![0] - nx, samples[j]![1] - ny]);
  }
  const cap = (j: number, from: number): [number, number][] => {
    const [cx, cy, w] = samples[j]!;
    const out: [number, number][] = [];
    const steps = 8;
    for (let k = 1; k < steps; k++) {
      const a = from - (k * Math.PI) / steps;
      out.push([cx + Math.cos(a) * (w / 2), cy + Math.sin(a) * (w / 2)]);
    }
    return out;
  };
  const last = samples.length - 1;
  const endCap = cap(last, tangents[last]! + Math.PI / 2);
  const startCap = cap(0, tangents[0]! - Math.PI / 2);
  return [...sideA, ...endCap, ...sideB.reverse(), ...startCap].map(
    (p) => [round(p[0]), round(p[1])] as const,
  );
}

/** An SVG path of a closed outline. */
export function outlineToPath(outline: readonly (readonly [number, number])[]): string {
  if (outline.length === 0) return "";
  let d = `M${outline[0]![0]} ${outline[0]![1]}`;
  for (let i = 1; i < outline.length; i++) d += `L${outline[i]![0]} ${outline[i]![1]}`;
  return `${d}Z`;
}

/** The SVG path of a stroke. */
export function strokePath(stroke: SignatureStroke, smoothing = 0.5): string {
  return outlineToPath(strokeOutline(stroke, smoothing));
}

export type Bounds = { x: number; y: number; width: number; height: number };

/** The typed name's rough extent in the logical space, centered on the pad above the baseline. */
export function typedBounds(typed: string, height: number): Bounds {
  const width = Math.min(
    SIGNATURE_WIDTH - 24,
    Math.max(40, typed.length * SIGNATURE_TYPED_SIZE * 0.5),
  );
  const baseline = height * SIGNATURE_BASELINE - 8;
  return {
    x: (SIGNATURE_WIDTH - width) / 2,
    y: baseline - SIGNATURE_TYPED_SIZE * 0.9,
    width,
    height: SIGNATURE_TYPED_SIZE * 1.2,
  };
}

/** Where the typed name's text is anchored, in the logical space. */
export function typedPosition(height: number): { x: number; y: number } {
  return { x: SIGNATURE_WIDTH / 2, y: height * SIGNATURE_BASELINE - 8 };
}

/** The box around the ink, with `padding` around it; the whole pad when a saved picture is shown. */
export function signatureBounds(
  value: SignatureValue,
  height: number,
  padding = 8,
  smoothing = 0.5,
): Bounds {
  const whole: Bounds = { x: 0, y: 0, width: SIGNATURE_WIDTH, height };
  if (value.image) return whole;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const include = (x: number, y: number) => {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  };
  for (const stroke of value.strokes)
    for (const [x, y] of strokeOutline(stroke, smoothing)) include(x, y);
  const typed = value.typed?.trim();
  if (typed) {
    const b = typedBounds(typed, height);
    include(b.x, b.y);
    include(b.x + b.width, b.y + b.height);
  }
  if (!Number.isFinite(minX)) return whole;
  const x = Math.max(0, minX - padding);
  const y = Math.max(0, minY - padding);
  return {
    x: round(x),
    y: round(y),
    width: round(Math.min(SIGNATURE_WIDTH, maxX + padding) - x),
    height: round(Math.min(height, maxY + padding) - y),
  };
}

export type SignatureExportOptions = {
  /** Cut the empty margin around the ink. Default `true`. */
  trim?: boolean;
  /** Margin kept around trimmed ink, in logical units. Default `8`. */
  padding?: number;
  /** A background color. Default none: the file is transparent (white for a JPEG). */
  background?: string;
  /** Draws every line in this color, in place of each stroke's own. */
  color?: string;
  /** Output pixels per logical unit. Default `2` (`1` for SVG). */
  scale?: number;
  /** The smoothing the pad used. Default `0.5`. */
  smoothing?: number;
  /** The logical height of the pad. Taken from the value when it has one. */
  height?: number;
};

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const heightOf = (value: SignatureValue, options: SignatureExportOptions) =>
  options.height ?? value.height ?? signatureHeight(12 / 5);

/** A standalone SVG of the signature, trimmed to the ink, in print inks. Empty text for an empty signature. */
export function signatureToSvg(
  value: SignatureValue,
  options: SignatureExportOptions = {},
): string {
  if (isSignatureEmpty(value)) return "";
  const height = heightOf(value, options);
  const smoothing = options.smoothing ?? 0.5;
  const box =
    options.trim === false
      ? { x: 0, y: 0, width: SIGNATURE_WIDTH, height }
      : signatureBounds(value, height, options.padding ?? 8, smoothing);
  const scale = options.scale ?? 1;
  const parts: string[] = [];
  if (options.background)
    parts.push(
      `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" fill="${escapeXml(options.background)}"/>`,
    );
  if (value.image)
    parts.push(
      `<image href="${escapeXml(value.image)}" x="0" y="0" width="${SIGNATURE_WIDTH}" height="${height}" preserveAspectRatio="xMidYMid meet"/>`,
    );
  const typed = value.typed?.trim();
  if (typed) {
    const at = typedPosition(height);
    parts.push(
      `<text x="${at.x}" y="${at.y}" text-anchor="middle" font-family="${escapeXml(SIGNATURE_FONT)}" font-size="${SIGNATURE_TYPED_SIZE}" fill="${escapeXml(printColor("ink", options.color))}">${escapeXml(typed)}</text>`,
    );
  }
  for (const stroke of value.strokes)
    parts.push(
      `<path d="${strokePath(stroke, smoothing)}" fill="${escapeXml(printColor(stroke.color, options.color))}"/>`,
    );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.x} ${box.y} ${box.width} ${box.height}" width="${round(box.width * scale)}" height="${round(box.height * scale)}">${parts.join("")}</svg>`;
}

/** The strokes as JSON text, for storing and for sending. */
export function signatureToJSON(value: SignatureValue): string {
  return JSON.stringify({
    strokes: value.strokes,
    ...(value.image ? { image: value.image } : {}),
    ...(value.typed ? { typed: value.typed } : {}),
    ...(value.height ? { height: value.height } : {}),
  });
}

const isNumber = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);

/**
 * Reads a signature from JSON text or from an object, and returns `null` for anything that is not
 * one. Coordinates are clamped to the pad, so a stored value can never draw outside it.
 */
export function parseSignature(input: unknown): SignatureValue | null {
  let raw: unknown = input;
  if (typeof input === "string") {
    try {
      raw = JSON.parse(input);
    } catch {
      return null;
    }
  }
  if (!raw || typeof raw !== "object") return null;
  const source = raw as Record<string, unknown>;
  if (!Array.isArray(source.strokes)) return null;
  const strokes: SignatureStroke[] = [];
  for (const item of source.strokes) {
    if (!item || typeof item !== "object") return null;
    const s = item as Record<string, unknown>;
    if (typeof s.color !== "string" || !isNumber(s.min) || !isNumber(s.max)) return null;
    if (!Array.isArray(s.points)) return null;
    const points: SignaturePoint[] = [];
    for (const p of s.points) {
      if (!Array.isArray(p) || p.length < 2 || !p.slice(0, 4).every(isNumber)) return null;
      points.push([
        clamp(p[0], 0, SIGNATURE_WIDTH),
        clamp(p[1], 0, 4 * SIGNATURE_WIDTH),
        p[2] ?? 0,
        clamp(p[3] ?? 0.5, 0, 1),
      ]);
    }
    strokes.push({
      color: s.color,
      min: clamp(s.min, 0.1, 40),
      max: clamp(s.max, 0.1, 40),
      ...(s.fixed ? { fixed: true } : {}),
      points,
    });
  }
  return {
    strokes,
    ...(typeof source.image === "string" && source.image ? { image: source.image } : {}),
    ...(typeof source.typed === "string" && source.typed ? { typed: source.typed } : {}),
    ...(isNumber(source.height) ? { height: source.height } : {}),
  };
}

export type SignatureImageType = "png" | "jpeg" | "webp";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

/**
 * The signature as a picture, as a data URL. It draws on an offscreen canvas at `scale` pixels per
 * logical unit, so it is sharp however the pad was sized. Empty text for an empty signature, and on
 * a server.
 */
export async function signatureToDataURL(
  value: SignatureValue,
  options: SignatureExportOptions & { type?: SignatureImageType; quality?: number } = {},
): Promise<string> {
  if (typeof document === "undefined" || isSignatureEmpty(value)) return "";
  const height = heightOf(value, options);
  const smoothing = options.smoothing ?? 0.5;
  const box =
    options.trim === false
      ? { x: 0, y: 0, width: SIGNATURE_WIDTH, height }
      : signatureBounds(value, height, options.padding ?? 8, smoothing);
  const scale = clamp(options.scale ?? 2, 0.1, 10);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(box.width * scale));
  canvas.height = Math.max(1, Math.ceil(box.height * scale));
  const context = canvas.getContext("2d");
  if (!context) return "";
  const type = options.type ?? "png";
  const background = options.background ?? (type === "jpeg" ? "#ffffff" : undefined);
  context.scale(scale, scale);
  context.translate(-box.x, -box.y);
  if (background) {
    context.fillStyle = background;
    context.fillRect(box.x, box.y, box.width, box.height);
  }
  if (value.image) {
    const image = await loadImage(value.image);
    if (image) context.drawImage(image, 0, 0, SIGNATURE_WIDTH, height);
  }
  const typed = value.typed?.trim();
  if (typed) {
    const at = typedPosition(height);
    context.fillStyle = printColor("ink", options.color);
    context.font = `${SIGNATURE_TYPED_SIZE}px ${SIGNATURE_FONT}`;
    context.textAlign = "center";
    context.fillText(typed, at.x, at.y);
  }
  for (const stroke of value.strokes) {
    context.fillStyle = printColor(stroke.color, options.color);
    context.fill(new Path2D(strokePath(stroke, smoothing)));
  }
  return canvas.toDataURL(`image/${type}`, options.quality);
}

/** A history of values with a limit, for undo and redo. */
export type SignatureHistory = {
  past: readonly SignatureValue[];
  present: SignatureValue;
  future: readonly SignatureValue[];
};

export const HISTORY_LIMIT = 60;

export function historyOf(present: SignatureValue): SignatureHistory {
  return { past: [], present, future: [] };
}

/** Makes `next` the present, keeping the last `limit` states behind it. A new change drops the redo. */
export function historyCommit(
  history: SignatureHistory,
  next: SignatureValue,
  limit = HISTORY_LIMIT,
): SignatureHistory {
  return {
    past: [...history.past, history.present].slice(-limit),
    present: next,
    future: [],
  };
}

export function historyUndo(history: SignatureHistory): SignatureHistory {
  const previous = history.past[history.past.length - 1];
  if (!previous) return history;
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  };
}

export function historyRedo(history: SignatureHistory): SignatureHistory {
  const next = history.future[0];
  if (!next) return history;
  return {
    past: [...history.past, history.present],
    present: next,
    future: history.future.slice(1),
  };
}

/** Whether a name is a named ink (and so follows the theme on the page). */
export function isNamedInk(color: string): color is SignatureInk {
  return isInk(color);
}
