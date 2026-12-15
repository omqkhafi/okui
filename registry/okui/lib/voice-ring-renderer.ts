// SPDX-License-Identifier: Apache-2.0
//
// The ring and the mono ring are adapted from voice-ring (https://libraries.dev/voice-ring): the way
// the rings are built and bent, and the way they are lit.
//
// MIT License
//
// Copyright (c) 2026 Jakub Antalik
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

// Draws the ring of a voice on a 2D canvas. Several circles lean off the view axis, are bent by a
// slow field in three dimensions and bundle into a ribbon of light. The ring is lit: a spectrum
// runs round it, soft passes bloom around it, the edges split into color and a bright spot slides
// along it. The mono ring is two loops of tube in one grey that the voice opens into a globe.
// It owns the canvas and the draw schedule, never an audio source.

import type { VoiceFrame } from "@/lib/okui/voice-renderer";

export type RingMode = "ring" | "mono";
export type RingFrame = VoiceFrame;

type Stroke = {
  /** x, y pairs in CSS pixels. */
  pts: number[];
  /** Brightness of each point, 0 to 1. */
  a: number[];
  /** Depth of each point, -1 far to 1 near. */
  z?: number[];
  /** Line width in CSS pixels. */
  w: number;
};

type Light = {
  cx: number;
  cy: number;
  r: number;
  stops: [number, number, number, number][];
  angle: number;
  intensity: number;
  halo: number;
  spot: { x: number; y: number; r: number; a: number };
  fringe: number;
};

const TAU = Math.PI * 2;
const clamp = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, value: number) => {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const hash = (n: number, s: number) => {
  const v = Math.sin(n * 12.9898 + s * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
/** Line widths and glows grow with the size of the picture, but not as fast as it does. */
const scaleOf = (size: number, power: number) => (size / 200) ** power;
/** Moves toward a target with a time constant for rising and one for falling. */
const approach = (value: number, target: number, seconds: number, up: number, down: number) =>
  value + (target - value) * (1 - Math.exp(-seconds / Math.max(1e-3, target > value ? up : down)));

// ---------------------------------------------------------------------------------- the motion

type Motion = {
  clock: number;
  t: number;
  drive: number;
  level: number;
  soft: number;
  bands: [number, number, number];
  softBands: [number, number, number];
  heard: number;
  spin: number;
  pan: number;
  panVelocity: number;
};

function createMotion(): Motion {
  return {
    clock: 0,
    t: 0,
    drive: 0,
    level: 0,
    soft: 0,
    bands: [0, 0, 0],
    softBands: [0, 0, 0],
    heard: 0,
    spin: 0,
    pan: 0,
    panVelocity: 0,
  };
}

// The voice only gives a level, so the three bands of a voice are given a little life of their own:
// slow drifts out of step with each other, scaled by the level.
function step(m: Motion, seconds: number, frame: RingFrame, mode: RingMode) {
  const rate = (mode === "ring" ? 1.6 : 1.2) * frame.speed;
  const drive = mode === "ring" ? 2 : 4;
  const proc = frame.focus;
  const level = clamp(frame.activity);
  const awake = 0.45 + 0.55 * Math.min(1, Math.max(m.heard * 2.5, proc));
  if (frame.animated) {
    m.clock += seconds;
    m.t += seconds * rate * awake * (1 + 0.5 * proc);
    m.drive += seconds * rate * (awake + drive * m.level + 1.3 * proc);
  }
  const breath = frame.animated ? 0.5 + 0.5 * Math.sin((TAU * m.clock) / 6) : 0.5;
  const idle = 0.08 * breath * (1 - proc);
  const raw: [number, number, number] = [
    level,
    level * (0.72 + 0.28 * Math.sin(m.clock * 2.3)),
    level * (0.6 + 0.4 * Math.sin(m.clock * 3.7 + 2)),
  ];
  m.level = approach(m.level, level, seconds, 0.16, 0.3);
  const shown = m.level + (1 - m.level) * idle;
  m.heard = approach(m.heard, m.level, seconds, 0.35, 0.9);
  for (let i = 0; i < 3; i++) {
    m.bands[i] = raw[i]! + (1 - raw[i]!) * idle * 0.6;
    m.softBands[i] = approach(m.softBands[i]!, m.bands[i]!, seconds, 0.35, 0.9);
  }
  m.soft = approach(m.soft, shown, seconds, 0.35, 0.9);
  if (frame.animated) {
    // Thinking turns the colors all the way round; when it ends the spin eases on to a whole turn.
    const whole = Math.ceil(m.spin / TAU - 1e-6) * TAU;
    const settle = Math.min(0.3, (whole - m.spin) * 0.6);
    m.spin += seconds * (2.1 * rate * proc + settle * (1 - proc));
  }
  // Leaning is a soft spring: it overshoots a little and settles, and only while a voice is heard.
  const goal = m.heard > 0.06 && proc < 0.5 ? frame.direction : 0;
  const stiff = Math.abs(goal) > Math.abs(m.pan) ? 2.5 : 1.6;
  if (frame.animated || Math.abs(goal - m.pan) > 1e-3) {
    m.panVelocity += (stiff * stiff * (goal - m.pan) - 2 * stiff * m.panVelocity) * seconds;
    m.pan += m.panVelocity * seconds;
  }
  return shown;
}

// ------------------------------------------------------------------------------ the geometry

/** A slow field in three dimensions: a large bend and a finer one, turning with the drive. */
function field(large: number, fine: number, drive: number, scale: number) {
  const k = 1 / Math.max(0.05, scale);
  const a = 0.9 * drive;
  const b = -0.7 * drive + 1.3;
  const c = 2.1 * drive;
  const d = -1.6 * drive;
  return (x: number, y: number, z: number) => {
    x *= k;
    y *= k;
    z *= k;
    return (
      large * (0.55 * Math.sin(2.1 * x + 1.3 * y + a) + 0.45 * Math.sin(1.7 * z - 1.9 * y + b)) +
      fine * Math.sin(4.3 * x - 3.1 * z + c) * Math.sin(3.7 * y + 2.9 * x + d)
    );
  };
}

/** The pull of a leaning voice on a point of the picture: the near side drawn out and bulging. */
function lean(pan: number, nx: number, ny: number) {
  const near = pan === 0 ? 0 : Math.max(0, nx * Math.sign(pan));
  return 1 + 0.36 * pan * nx * 0.5 + 0.28 * Math.abs(pan) * near * (1 - ny * ny) * 0.5;
}

function ringStrokes(size: number, m: Motion, shown: number, proc: number) {
  const o = size / 2;
  const level = shown;
  const [low, mid] = m.softBands;
  const high = m.bands[2];
  const radius = o * 0.56 * (1 + 0.17 * m.soft) * (1 - 0.06 * proc);
  const large = 0.02 + (0.14 * low + 0.06 * level) * 1.45;
  const fine = 0.01 + (0.07 * mid + 0.03 * high) * 1.45;
  const bend = field(large, fine, m.drive, 1.75);
  const width = Math.max(0.6, 1.85 * scaleOf(size, 0.5));
  const rings = 6;
  const segments = 140;
  const built: { dirs: number[]; f: number[]; a: number[]; r: number }[] = [];
  let total = 0;
  let count = 0;
  for (let p = 0; p < rings; p++) {
    const sign = p % 2 ? 1 : -1;
    const turn = 0.16 * (0.5 + hash(p, 2.1)) * sign;
    const incline = Math.max(
      0.02,
      0.91 * (0.2 + 0.8 * hash(p, 3.1)) +
        0.03 * Math.sin(m.t * 0.27 + p * 1.3) +
        0.08 * Math.sin(m.drive * 0.35 + p * 1.7),
    );
    const azimuth = hash(p, 7.7) * TAU + m.t * 0.05 * sign + m.drive * turn;
    const nx = Math.sin(incline) * Math.cos(azimuth);
    const ny = Math.sin(incline) * Math.sin(azimuth);
    const nz = Math.cos(incline);
    const flat = Math.hypot(nx, nz);
    const q = nz / flat;
    const u = -nx / flat;
    const v = ny * u;
    const k = nz * q - nx * u;
    const j = -ny * q;
    const sin = Math.sin(incline);
    const dirs: number[] = [];
    const f: number[] = [];
    const a: number[] = [];
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * TAU;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const x = q * c + v * s;
      const y = k * s;
      const z = u * c + j * s;
      const value = bend(x, y, z);
      dirs.push(x, y);
      f.push(value);
      total += value;
      count++;
      a.push(0.62 + 0.38 * clamp((z / sin + 1) / 2));
    }
    built.push({ dirs, f, a, r: radius * (1 + 0.02 * (p - (rings - 1) / 2)) });
  }
  const mean = count ? total / count : 0;
  // What is left of the bend after the mean and the drift of the whole ring is what bends it.
  let drift = 0;
  let rise = 0;
  for (const { dirs, f } of built) {
    for (let i = 0; i < f.length; i++) {
      const x = dirs[2 * i]!;
      const y = dirs[2 * i + 1]!;
      const len = Math.hypot(x, y) || 1;
      drift += (f[i]! - mean) * (x / len);
      rise += (f[i]! - mean) * (y / len);
    }
  }
  drift = count ? (2 * drift) / count : 0;
  rise = count ? (2 * rise) / count : 0;
  return {
    radius,
    strokes: built.map(({ dirs, f, a, r }): Stroke => {
      const pts: number[] = [];
      for (let i = 0; i < f.length; i++) {
        const x = dirs[2 * i]!;
        const y = dirs[2 * i + 1]!;
        const len = Math.hypot(x, y) || 1;
        const nx = x / len;
        const ny = y / len;
        const d = r * (1 + f[i]! - mean - drift * nx - rise * ny) * lean(m.pan, nx, ny);
        pts.push(o + x * d + m.pan * 0.21 * radius, o - y * d);
      }
      return { pts, a, w: width };
    }),
  };
}

// The mono ring: two loops, each a circle tipped off the view axis and bent by waves that turn with
// the drive. A voice opens them: they tip further and the waves grow, until they read as a globe.
const SHADE = [-0.45, 0.55, 0.7] as const;
const SHADE_LENGTH = Math.hypot(...SHADE);

function tubeStrokes(size: number, m: Motion, proc: number) {
  const o = size / 2;
  const soft = m.soft;
  const mid = m.softBands[1];
  const radius = o * 0.44 * (1 + 0.08 * soft) * (1 - 0.06 * proc);
  const width = Math.max(0.5, 1.7 * scaleOf(size, 0.6));
  const loops = 2;
  const segments = 180;
  const open = 0.22 + 0.6 * soft;
  const rest = 0.12;
  const bent = rest + (1 - rest) * clamp(soft * 1.85);
  const twist = 0.9 * bent;
  const wobble = 0.2 * bent;
  const phase = m.drive * 2.1;
  const calm = 1 - smooth(0.1, 0.5, soft);
  const sway = 0.18 * calm;
  const slight = 0.05 * calm;
  const drift = 0.03 * calm;
  const cx = o + radius * drift * Math.sin(0.9 * m.t + 0.6);
  const cy = o + radius * drift * Math.sin(0.7 * m.t + 2.1);
  const out: Stroke[] = [];
  for (let l = 0; l < loops; l++) {
    const b = l * 2.399;
    const tip =
      open * (1 + 0.25 * Math.sin(0.17 * phase + b)) + sway * Math.sin(1.3 * m.t + 1.3 * b);
    const turn =
      (l * TAU) / loops +
      0.23 * phase * (l % 2 ? -1 : 1) +
      0.4 * Math.sin(0.11 * phase + b) +
      m.spin;
    const nx = Math.sin(tip) * Math.cos(turn);
    const ny = Math.sin(tip) * Math.sin(turn);
    const nz = Math.cos(tip);
    const flat = Math.hypot(nx, nz) || 1;
    const g = nz / flat;
    const h = -nx / flat;
    const i2 = ny * h;
    const n2 = nz * g - nx * h;
    const d2 = -ny * g;
    const lift = 0.2 * twist * Math.sin(0.29 * phase + 1.3 + b);
    const lift2 = 0.07 * twist * Math.sin(0.23 * phase + 0.4 + b);
    const w2 = 0.07 * wobble * Math.sin(0.33 * phase + 0.4 + b);
    const w3 = 0.04 * wobble * Math.sin(0.27 * phase + 1 + b);
    const w4 = 0.04 * 1.85 * mid;
    const s2 = slight * Math.sin(1.1 * m.t + 0.7 + b);
    const s3 = 0.6 * slight * Math.sin(1.5 * m.t + 1.9 + b);
    const gap = 1 - 0.035 * l;
    const pts3: [number, number, number][] = [];
    for (let i = 0; i < segments; i++) {
      const w = (i / segments) * TAU;
      const c = Math.cos(w);
      const s = Math.sin(w);
      const rr =
        gap *
        (1 +
          w2 * Math.cos(2 * w + 0.41 * phase + b) +
          w3 * Math.cos(3 * w - 0.35 * phase + 0.8 + b) +
          w4 * Math.cos(4 * w + 0.5 * phase + b) +
          s2 * Math.cos(2 * w + 0.7 * m.t + b) +
          s3 * Math.cos(3 * w - 0.5 * m.t + b));
      const lifted =
        gap *
        (lift * Math.sin(2 * w + 0.37 * phase + b) +
          lift2 * Math.sin(3 * w - 0.31 * phase + 2.1 + b));
      pts3.push([
        (g * c + i2 * s) * rr + nx * lifted,
        n2 * s * rr + ny * lifted,
        (h * c + d2 * s) * rr + nz * lifted,
      ]);
    }
    const pts: number[] = [];
    const a: number[] = [];
    const z: number[] = [];
    for (let i = 0; i < segments; i++) {
      const [x, y, depth] = pts3[i]!;
      const lens = 50 / (50 - depth);
      pts.push(cx + x * radius * lens, cy - y * radius * lens);
      const next = pts3[(i + 1) % segments]!;
      const prev = pts3[(i + segments - 1) % segments]!;
      const tx = next[0] - prev[0];
      const ty = next[1] - prev[1];
      const tz = next[2] - prev[2];
      const len = Math.hypot(tx, ty, tz) || 1;
      const facing = (tx * SHADE[0] + ty * SHADE[1] + tz * SHADE[2]) / (len * SHADE_LENGTH);
      const side = Math.sqrt(Math.max(0, 1 - facing * facing));
      const near = clamp((depth + 1) / 2);
      a.push(clamp(0.12 + 0.6 * side * (0.55 + 0.45 * near) + 0.28 * near + 0.08 * soft));
      z.push(near * 2 - 1);
    }
    out.push({ pts, a, z, w: width });
  }
  return out;
}

// -------------------------------------------------------------------------------- the painting

const FRINGE_WARM: [number, number, number] = [120, 232, 214];
const FRINGE_COOL: [number, number, number] = [64, 72, 255];
const rgb = (r: number, g: number, b: number) =>
  `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
const HAS_FILTER =
  typeof CanvasRenderingContext2D === "function" && "filter" in CanvasRenderingContext2D.prototype;

type Buffers = {
  full: CanvasRenderingContext2D;
  half?: CanvasRenderingContext2D;
  quarter?: CanvasRenderingContext2D;
};
const buffers = new WeakMap<CanvasRenderingContext2D, Buffers>();

function offscreen(width: number, height: number) {
  const canvas =
    typeof OffscreenCanvas === "function"
      ? new OffscreenCanvas(width, height)
      : Object.assign(document.createElement("canvas"), { width, height });
  return canvas.getContext("2d") as CanvasRenderingContext2D;
}

function buffer(ctx: CanvasRenderingContext2D) {
  const { width, height } = ctx.canvas;
  let found = buffers.get(ctx);
  if (!found || found.full.canvas.width !== width || found.full.canvas.height !== height) {
    found = { full: offscreen(width, height) };
    if (!HAS_FILTER) {
      found.half = offscreen(Math.ceil(width / 2), Math.ceil(height / 2));
      found.quarter = offscreen(Math.ceil(width / 4), Math.ceil(height / 4));
    }
    buffers.set(ctx, found);
  }
  found.full.setTransform(1, 0, 0, 1, 0, 0);
  found.full.clearRect(0, 0, width, height);
  found.full.setTransform(ctx.getTransform());
  return found;
}

function shrink(into: CanvasRenderingContext2D, from: CanvasRenderingContext2D) {
  into.globalCompositeOperation = "copy";
  into.imageSmoothingEnabled = true;
  into.imageSmoothingQuality = "high";
  into.drawImage(from.canvas as CanvasImageSource, 0, 0, into.canvas.width, into.canvas.height);
}

/** Lays the bloom buffer over the picture, softened: by a blur where the canvas has one, else by going small and back. */
function lay(
  ctx: CanvasRenderingContext2D,
  found: Buffers,
  operation: GlobalCompositeOperation,
  blur: number,
) {
  const matrix = ctx.getTransform();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = operation;
  ctx.globalAlpha = 1;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (HAS_FILTER || blur <= 0) {
    if (blur > 0) ctx.filter = `blur(${blur * Math.hypot(matrix.a, matrix.b)}px)`;
    ctx.drawImage(found.full.canvas as CanvasImageSource, 0, 0);
  } else if (found.half && found.quarter) {
    shrink(found.half, found.full);
    shrink(found.quarter, found.half);
    shrink(found.half, found.quarter);
    ctx.drawImage(
      found.half.canvas as CanvasImageSource,
      0,
      0,
      found.half.canvas.width * 2,
      found.half.canvas.height * 2,
    );
  }
  ctx.restore();
}

function conic(ctx: CanvasRenderingContext2D, light: Light) {
  const gradient =
    typeof ctx.createConicGradient === "function"
      ? ctx.createConicGradient(light.angle, light.cx, light.cy)
      : ctx.createLinearGradient(
          light.cx - light.r,
          light.cy - light.r,
          light.cx + light.r,
          light.cy + light.r,
        );
  for (const [offset, r, g, b] of light.stops) gradient.addColorStop(clamp(offset), rgb(r, g, b));
  return gradient;
}

function paintLight(ctx: CanvasRenderingContext2D, strokes: Stroke[], light: Light, dark: boolean) {
  const paths = strokes.map((stroke) => {
    const path = new Path2D();
    const count = stroke.pts.length >> 1;
    let sum = 0;
    for (let i = 0; i < count; i++) {
      if (i === 0) path.moveTo(stroke.pts[0]!, stroke.pts[1]!);
      else path.lineTo(stroke.pts[2 * i]!, stroke.pts[2 * i + 1]!);
      sum += stroke.a[i]!;
    }
    path.closePath();
    return { path, a: count ? sum / count : 1, w: stroke.w };
  });
  const each = Math.max(1, paths.length);
  const intensity = light.intensity;
  const operation: GlobalCompositeOperation = dark ? "lighter" : "source-over";
  const draw = (
    target: CanvasRenderingContext2D,
    width: (w: number) => number,
    alpha: (a: number) => number,
  ) => {
    for (const item of paths) {
      target.lineWidth = width(item.w);
      target.globalAlpha = clamp(alpha(item.a));
      target.stroke(item.path);
    }
  };
  const setup = (target: CanvasRenderingContext2D, style: string | CanvasGradient) => {
    target.lineCap = "round";
    target.lineJoin = "round";
    target.globalCompositeOperation = operation;
    target.strokeStyle = style;
  };

  const found = buffer(ctx);
  const spectrum = conic(found.full, light);
  setup(found.full, spectrum);
  // A wide, faint halo, then three tighter blooms, all into a buffer that is laid on blurred.
  const halo = (light.halo * intensity * (dark ? 1 : 0.2)) / each;
  for (const [factor, alpha] of [
    [0.7, 0.045],
    [0.42, 0.075],
    [0.24, 0.11],
    [0.12, 0.16],
  ] as const) {
    draw(
      found.full,
      () => light.r * factor,
      () => alpha * halo,
    );
  }
  const bloom = intensity * (dark ? 1 : 0.6) * 0.55;
  for (const [factor, alpha] of [
    [16, 0.05],
    [8, 0.11],
    [4, 0.2],
  ] as const) {
    draw(
      found.full,
      (w) => w * factor * 1.4,
      (a) => alpha * bloom * a,
    );
  }
  lay(ctx, found, operation, 3.7);

  ctx.save();
  setup(ctx, conic(ctx, light));
  if (dark && light.fringe > 0) {
    // The edges split: a warm-cyan copy a little larger and a blue one a little smaller.
    for (const [scale, color, alpha] of [
      [1 + light.fringe, FRINGE_WARM, 0.16],
      [1 - light.fringe, FRINGE_COOL, 0.22],
    ] as const) {
      ctx.save();
      ctx.translate(light.cx, light.cy);
      ctx.scale(scale, scale);
      ctx.translate(-light.cx, -light.cy);
      ctx.strokeStyle = rgb(color[0], color[1], color[2]);
      draw(
        ctx,
        (w) => (w * 1.4) / scale,
        (a) => alpha * intensity * a,
      );
      ctx.restore();
    }
    ctx.strokeStyle = conic(ctx, light);
  }
  draw(
    ctx,
    (w) => w,
    (a) => 0.7 * a * (0.75 + 0.25 * intensity),
  );
  if (dark) {
    const spot = light.spot;
    const glow = ctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, spot.r);
    glow.addColorStop(0, "rgba(255,255,255,1)");
    glow.addColorStop(0.35, "rgba(255,255,255,0.45)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = glow;
    draw(
      ctx,
      (w) => w * 2.2,
      (a) => spot.a * a,
    );
  }
  ctx.restore();
}

/** The grey of the tube, from 0 (shadow) to 1 (lit); with a color of a mood laid over it. */
function tubeColor(
  n: number,
  dark: boolean,
  mood: { color: readonly [number, number, number]; amount: number } | null,
) {
  const grey = dark ? 255 * (0.16 + 0.84 * n) : 255 * (0.1 + 0.6 * (1 - n));
  let r = grey;
  let g = grey;
  let b = grey;
  if (mood) {
    const tone = (c: number) =>
      dark
        ? Math.min(255, c * (0.3 + 0.9 * n) * 0.9 + 90 * n ** 4)
        : Math.min(255, c * (0.45 + 0.55 * (1 - n)) * 0.9);
    r += (tone(mood.color[0]) - r) * mood.amount;
    g += (tone(mood.color[1]) - g) * mood.amount;
    b += (tone(mood.color[2]) - b) * mood.amount;
  }
  return rgb(Math.max(0, r), Math.max(0, g), Math.max(0, b));
}

function paintTube(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  dark: boolean,
  mood: { color: readonly [number, number, number]; amount: number } | null,
) {
  const chunk = 6;
  const pieces: { stroke: Stroke; from: number; to: number; z: number }[] = [];
  for (const stroke of strokes) {
    const count = stroke.pts.length >> 1;
    for (let start = 0; start < count; start += chunk) {
      const end = Math.min(count, start + chunk);
      let depth = 0;
      for (let i = start; i <= end; i++) depth += stroke.z?.[i % count] ?? 0;
      pieces.push({ stroke, from: Math.max(0, start - 1), to: end, z: depth / (end - start + 1) });
    }
  }
  // Far pieces first, so near ones cover them: each erases a little around itself before it draws.
  pieces.sort((a, b) => a.z - b.z);
  ctx.save();
  ctx.lineCap = "butt";
  ctx.lineJoin = "round";
  for (const { stroke, from, to } of pieces) {
    const count = stroke.pts.length >> 1;
    const at = (i: number) => ((i % count) + count) % count;
    const path = new Path2D();
    for (let i = from; i <= to; i++) {
      const k = at(i);
      if (i === from) path.moveTo(stroke.pts[2 * k]!, stroke.pts[2 * k + 1]!);
      else path.lineTo(stroke.pts[2 * k]!, stroke.pts[2 * k + 1]!);
    }
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = stroke.w * 1.35;
    ctx.stroke(path);
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = tubeColor(dark ? 0.62 : 0.5, dark, mood);
    ctx.lineWidth = stroke.w;
    ctx.stroke(path);
    let lit = 0;
    for (let i = from; i <= to; i++) lit += stroke.a[at(i)]!;
    lit /= to - from + 1;
    const shine = clamp((dark ? 0.6 : 0.45) * lit * lit);
    if (shine > 0.01) {
      ctx.save();
      ctx.translate(-0.17 * stroke.w, -0.19 * stroke.w);
      ctx.strokeStyle = `rgba(255,255,255,${shine.toFixed(3)})`;
      ctx.lineWidth = stroke.w * 0.32;
      ctx.stroke(path);
      ctx.restore();
    }
  }
  ctx.restore();
}

/** Turns the three colors of the ring into a spectrum that goes round and meets itself. */
function spectrum(palette: RingFrame["palette"]): [number, number, number, number][] {
  const [a, b, c] = palette.map((color) => color.map((channel) => channel * 255)) as [
    number[],
    number[],
    number[],
  ];
  const blend = (x: number[], y: number[], t: number) =>
    [mix(x[0]!, y[0]!, t), mix(x[1]!, y[1]!, t), mix(x[2]!, y[2]!, t)] as const;
  const warm = blend(a, b, 0.55);
  const cool = blend(b, c, 0.5);
  const back = blend(c, a, 0.5);
  const stops: [number, readonly number[]][] = [
    [0, a],
    [0.14, warm],
    [0.34, b],
    [0.5, cool],
    [0.66, c],
    [0.82, blend(b, c, 0.25)],
    [0.92, back],
    [1, a],
  ];
  return stops.map(([offset, color]) => [offset, color[0]!, color[1]!, color[2]!]);
}

// ------------------------------------------------------------------------------- the renderer

/** Draws the ring, or the mono ring, with 2D canvas. It never opens an audio source. */
export function createRingRenderer(
  canvas: HTMLCanvasElement,
  mode: RingMode,
  read: (seconds: number) => RingFrame,
  onError: (error: Error) => void,
) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) throw new Error("A 2D canvas is unavailable in this browser.");
  const motion = createMotion();
  let disposed = false;
  let frameId = 0;
  let previous = 0;
  let visible = true;
  let failed = false;
  let size = { width: canvas.clientWidth, height: canvas.clientHeight };

  const pause = () => {
    cancelAnimationFrame(frameId);
    frameId = 0;
    previous = 0;
  };
  const draw = (now: number) => {
    frameId = 0;
    if (disposed || !visible || document.hidden) {
      previous = 0;
      return;
    }
    try {
      const seconds = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
      const frame = read(seconds);
      const shown = step(motion, seconds, frame, mode);
      previous = frame.animated ? now : 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const edge = Math.max(1, Math.min(size.width, size.height));
      const wide = Math.max(1, Math.round(size.width * dpr));
      const high = Math.max(1, Math.round(size.height * dpr));
      if (canvas.width !== wide || canvas.height !== high) {
        canvas.width = wide;
        canvas.height = high;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // The picture is a square in the middle of the canvas.
      ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        ((size.width - edge) / 2) * dpr,
        ((size.height - edge) / 2) * dpr,
      );
      const proc = frame.focus;
      if (mode === "ring") {
        const built = ringStrokes(edge, motion, shown, proc);
        const half = edge / 2;
        const lit = 0.5 * shown + 0.5 * motion.soft;
        const angle = 2.3 + 0.25 * Math.sin(motion.t * 0.21) + 2 * motion.spin;
        paintLight(
          ctx,
          built.strokes,
          {
            cx: half,
            cy: half,
            r: built.radius,
            stops: spectrum(frame.palette),
            angle:
              -Math.PI / 2 -
              0.35 +
              (0.5 * Math.sin(motion.t * 0.07) + 0.4 * Math.sin(motion.drive * 0.2)) +
              motion.spin,
            intensity: (0.62 + 0.55 * lit + 0.5 * proc) * 0.78,
            halo: 0.5 * (1 + 0.6 * proc) * frame.glow,
            spot: {
              x: half + Math.cos(angle) * built.radius,
              y: half + Math.sin(angle) * built.radius,
              r: built.radius * (0.5 + 0.25 * proc),
              a: (0.5 + 0.35 * lit + 0.4 * proc) * 1.4,
            },
            fringe: (0.016 + 0.012 * lit) * frame.glow,
          },
          frame.dark,
        );
      } else {
        const amount = Math.min(1, Math.abs(frame.mood)) * 0.9;
        paintTube(
          ctx,
          tubeStrokes(edge, motion, proc),
          frame.dark,
          amount > 0.01
            ? {
                color: frame.palette[0].map((channel) => channel * 255) as [number, number, number],
                amount,
              }
            : null,
        );
      }
      if (frame.animated) frameId = requestAnimationFrame(draw);
    } catch (error) {
      failed = true;
      pause();
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  };
  const requestDraw = () => {
    if (!disposed && !failed && visible && !document.hidden && !frameId)
      frameId = requestAnimationFrame(draw);
  };
  const visibility = () => {
    if (document.hidden) pause();
    else requestDraw();
  };
  const resize = new ResizeObserver(([entry]) => {
    if (entry) size = { width: entry.contentRect.width, height: entry.contentRect.height };
    requestDraw();
  });
  resize.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible) requestDraw();
    else pause();
  });
  intersection.observe(canvas);
  document.addEventListener("visibilitychange", visibility);
  requestDraw();
  return {
    requestDraw,
    dispose: () => {
      disposed = true;
      pause();
      resize.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    },
  };
}
