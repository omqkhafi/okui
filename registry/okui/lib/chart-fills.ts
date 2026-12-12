// SPDX-License-Identifier: Apache-2.0

/**
 * What a chart can be filled with besides a flat color: the pattern presets, ordered (Bayer) dither
 * and the fade masks of a plot background. All of it is plain data and plain functions, so the
 * components (`patterns`, `dither`, `background`) and the charts draw it and the tests check it
 * without a DOM.
 */

// ---------------------------------------------------------------------------------------------
// Pattern presets
// ---------------------------------------------------------------------------------------------

type PatternPresetFamily = "lines" | "grids" | "dashed" | "dots" | "circles" | "tiles";

/** A preset's artwork in a square tile of `size` units: filled paths and 1-unit stroked paths. */
type PatternArt = {
  family: PatternPresetFamily;
  size: number;
  /** Filled artwork. */
  fill?: string;
  /** Stroked artwork. The width follows `strokeWidth`. */
  stroke?: string;
};

const PATTERN_ART = {
  vertical: { family: "lines", size: 6, stroke: "M5.5 0V6M-0.5 0V6" },
  "vertical-dense": { family: "lines", size: 3, stroke: "M2.5 0V3M-0.5 0V3" },
  horizontal: { family: "lines", size: 6, stroke: "M0 5.5H6M0 -0.5H6" },
  "horizontal-dense": { family: "lines", size: 3, stroke: "M0 2.5H3M0 -0.5H3" },
  "diagonal-up": { family: "lines", size: 6, stroke: "M-2 1L1 -2M-1 6L6 -1M4 7L7 4" },
  "diagonal-up-sparse": {
    family: "lines",
    size: 12,
    stroke: "M-2 1L1 -2M-1 12L12 -1M10 13L13 10",
  },
  "diagonal-down": { family: "lines", size: 6, stroke: "M-1 -1L7 7M-2 4L2 8M4 -2L8 2" },
  "diagonal-down-sparse": {
    family: "lines",
    size: 12,
    stroke: "M-1 -1L13 13M-2 10L2 14M10 -2L14 2",
  },
  grid: { family: "grids", size: 6, stroke: "M5.5 0V6M-0.5 0V6M0 5.5H6M0 -0.5H6" },
  "vertical-dashed": { family: "dashed", size: 6, fill: "M5 1h1v3h-1z" },
  "horizontal-dashed": { family: "dashed", size: 6, fill: "M1 5h3v1h-3z" },
  "horizontal-dashed-dense": { family: "dashed", size: 6, fill: "M1 5h3v1h-3zM1 2h3v1h-3z" },
  "grid-dashed": { family: "dashed", size: 6, fill: "M5 1h1v3h-1zM1 5h3v1h-3z" },
  "grid-dotted": {
    family: "dashed",
    size: 6,
    fill: "M1 5h1v1h-1zM3 5h1v1h-1zM5 5h1v1h-1zM5 3h1v1h-1zM5 1h1v1h-1z",
  },
  dots: { family: "dots", size: 6, fill: "M5 5h1v1h-1z" },
  "dots-sparse": { family: "dots", size: 12, fill: "M11 11h1v1h-1zM5 5h1v1h-1z" },
  "diagonal-dots-up": { family: "dots", size: 6, fill: "M5 5h1v1h-1zM3 1h1v1h-1zM1 3h1v1h-1z" },
  "diagonal-dots-up-sparse": {
    family: "dots",
    size: 12,
    fill: "M5 5h1v1h-1zM11 11h1v1h-1zM3 7h1v1h-1zM1 9h1v1h-1zM7 3h1v1h-1zM9 1h1v1h-1z",
  },
  "diagonal-dots-down": {
    family: "dots",
    size: 6,
    fill: "M5 5h1v1h-1zM3 3h1v1h-1zM1 1h1v1h-1z",
  },
  "diagonal-dots-down-sparse": {
    family: "dots",
    size: 12,
    fill: "M11 11h1v1h-1zM9 9h1v1h-1zM7 7h1v1h-1zM5 5h1v1h-1zM3 3h1v1h-1zM1 1h1v1h-1z",
  },
  "circles-dense": {
    family: "circles",
    size: 6,
    fill: "M1 2.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z",
  },
  circles: { family: "circles", size: 12, fill: "M4 5.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z" },
  "circles-sparse": {
    family: "circles",
    size: 24,
    fill: "M4 5.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0zM16 17.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z",
  },
  blocks: { family: "tiles", size: 6, fill: "M1 1h3v3h-3z" },
  "checkerboard-xs": { family: "tiles", size: 6, fill: "M0 0h3v3h-3zM3 3h3v3h-3z" },
  "checkerboard-sm": { family: "tiles", size: 8, fill: "M0 0h4v4h-4zM4 4h4v4h-4z" },
  checkerboard: { family: "tiles", size: 12, fill: "M0 0h6v6h-6zM6 6h6v6h-6z" },
  "checkerboard-lg": { family: "tiles", size: 24, fill: "M0 0h12v12h-12zM12 12h12v12h-12z" },
  "checkerboard-inset": { family: "tiles", size: 12, fill: "M0 0h5v5h-5zM6 6h5v5h-5z" },
} as const satisfies Record<string, PatternArt>;

type PatternPresetName = keyof typeof PATTERN_ART;

/** Every preset id, `none` first. `none` draws nothing. */
const PATTERN_PRESET_IDS = ["none", ...(Object.keys(PATTERN_ART) as PatternPresetName[])] as const;

type PatternPresetId = (typeof PATTERN_PRESET_IDS)[number];

/** Every preset except `none`, in display order, for a picker. */
const PATTERN_PRESETS: readonly {
  id: PatternPresetName;
  family: PatternPresetFamily;
  size: number;
}[] = (Object.keys(PATTERN_ART) as PatternPresetName[]).map((id) => ({
  id,
  family: PATTERN_ART[id].family,
  size: PATTERN_ART[id].size,
}));

/** A known preset id, or `none` for anything else. */
function resolvePatternPresetId(preset: string | null | undefined): PatternPresetId {
  return preset && (PATTERN_PRESET_IDS as readonly string[]).includes(preset)
    ? (preset as PatternPresetId)
    : "none";
}

/** The artwork of a preset, or `null` for `none`. */
function patternPresetArt(preset: string | null | undefined): PatternArt | null {
  const id = resolvePatternPresetId(preset);
  return id === "none" ? null : PATTERN_ART[id];
}

/** The size a preset's tile is drawn at. */
function patternPresetTileSize(preset: string | null | undefined, scale = 1): number {
  return (patternPresetArt(preset)?.size ?? 6) * scale;
}

// ---------------------------------------------------------------------------------------------
// Ordered (Bayer) dither
// ---------------------------------------------------------------------------------------------

type DitherMatrixSize = 4 | 8;

/** The recursive Bayer matrix of side `n`, its values spread over (0, 1). */
function bayerMatrix(n: 2 | 4 | 8): number[][] {
  let m = [
    [0, 2],
    [3, 1],
  ];
  while (m.length < n) {
    const size = m.length;
    const next: number[][] = Array.from({ length: size * 2 }, () =>
      new Array<number>(size * 2).fill(0),
    );
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const v = (m[y]?.[x] ?? 0) * 4;
        const top = next[y];
        const bottom = next[y + size];
        if (top && bottom) {
          top[x] = v;
          top[x + size] = v + 2;
          bottom[x] = v + 3;
          bottom[x + size] = v + 1;
        }
      }
    }
    m = next;
  }
  const count = n * n;
  return m.map((row) => row.map((v) => (v + 0.5) / count));
}

const MATRICES: Record<DitherMatrixSize, number[][]> = {
  4: bayerMatrix(4),
  8: bayerMatrix(8),
};

/** The threshold of the grid cell at (`col`, `row`). Negative indices wrap. */
function ditherThreshold(col: number, row: number, matrix: DitherMatrixSize = 8): number {
  const rows = MATRICES[matrix];
  const r = ((row % matrix) + matrix) % matrix;
  const c = ((col % matrix) + matrix) % matrix;
  return rows[r]?.[c] ?? 0.5;
}

/** Clamps to 0-1, then applies `gamma`: above 1 thins the dither, below 1 thickens it. */
function shapeDensity(t: number, gamma = 1): number {
  const clamped = Math.min(1, Math.max(0, t));
  return gamma === 1 ? clamped : clamped ** gamma;
}

/** A density between `from` (at `t` 0) and `to` (at `t` 1). */
function rampDensity(t: number, from: number, to: number, gamma = 1): number {
  const clamped = Math.min(1, Math.max(0, t));
  return shapeDensity(from + (to - from) * clamped, gamma);
}

/** One cell as path data. */
function cellPath(x: number, y: number, size: number, height = size): string {
  return `M${x} ${y}h${size}v${height}h${-size}z`;
}

type DitherFieldOptions = {
  /** Where the field starts and how large it is, in px. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Cell pitch in px. */
  cell: number;
  /** The gap between cells in px. */
  gap?: number;
  matrix?: DitherMatrixSize;
  /** The density at the middle of a cell, in px. */
  density: (cx: number, cy: number) => number;
};

/**
 * The path of every inked cell in a rectangle. The grid is anchored at (0, 0), so fields next to
 * each other line up.
 */
function ditherFieldPath({
  x,
  y,
  width,
  height,
  cell,
  gap = 0,
  matrix = 8,
  density,
}: DitherFieldOptions): string {
  if (cell <= 0 || width <= 0 || height <= 0) return "";
  const size = Math.max(0.5, cell - gap);
  const col0 = Math.floor(x / cell);
  const col1 = Math.ceil((x + width) / cell);
  const row0 = Math.floor(y / cell);
  const row1 = Math.ceil((y + height) / cell);
  const parts: string[] = [];
  for (let row = row0; row < row1; row++) {
    const py = row * cell;
    for (let col = col0; col < col1; col++) {
      const px = col * cell;
      const d = density(px + cell / 2, py + cell / 2);
      if (d > 0 && d > ditherThreshold(col, row, matrix)) parts.push(cellPath(px, py, size));
    }
  }
  return parts.join("");
}

const TAU = Math.PI * 2;

/** An angle with 0 at 12 o'clock, growing clockwise, in [0, 2π). */
function clockAngle(x: number, y: number): number {
  const a = Math.atan2(x, -y);
  return a < 0 ? a + TAU : a;
}

/** Where angle `a` falls along an arc that starts at `start` and spans `span`, 0 at the start. */
function arcProgress(a: number, start: number, span: number): number {
  if (span <= 0) return 0;
  return ((((a - start) % TAU) + TAU) % TAU) / span;
}

/** The options `dither` takes on a series. */
type DitherOptions = {
  /** The ink. It is the series color by default. */
  color?: string;
  /** Cell pitch in px. 3 by default. */
  cell?: number;
  /** Gap between cells in px. 0 by default. */
  gap?: number;
  /** Exponent on the density: above 1 thins the dither, below 1 thickens it. 1 by default. */
  gamma?: number;
  /** Bayer matrix size: 8 gives smoother ramps, 4 a chunkier grid. 8 by default. */
  matrix?: DitherMatrixSize;
  /** How strong the solid tint under the dither is, 0 to 1. 0.1 by default. */
  tint?: number;
};

type ResolvedDither = {
  cell: number;
  gap: number;
  gamma: number;
  matrix: DitherMatrixSize;
  tint: number;
  color?: string;
};

/** `true` is the defaults, an object is the defaults with it laid over, anything else is `null`. */
function resolveDither(dither: boolean | DitherOptions | undefined): ResolvedDither | null {
  if (!dither) return null;
  const o = dither === true ? {} : dither;
  return {
    cell: Math.max(1, o.cell ?? 3),
    gap: Math.max(0, o.gap ?? 0),
    gamma: o.gamma ?? 1,
    matrix: o.matrix ?? 8,
    tint: Math.min(1, Math.max(0, o.tint ?? 0.1)),
    color: o.color,
  };
}

type AreaColumnPoint = {
  x: number;
  /** The top edge, the curve, in px. */
  y: number;
  /** The bottom edge in px: the baseline, or the series below when stacked. */
  y0: number;
};

/**
 * The cells of a dithered area: dense under the curve and thinning toward the baseline. `relative`
 * mixes two ways of going about it. At 0 the density follows the height in the plot, so tall
 * stretches are dense and the low tail is sparse. At 1 it follows the depth under the curve, so it
 * is always solid right under the line. Clip the result to the area.
 */
function areaDitherPath(
  points: readonly AreaColumnPoint[],
  options: {
    /** The width of the plot the cells cover, from its start edge. */
    width: number;
    cell: number;
    gap?: number;
    gamma?: number;
    matrix?: DitherMatrixSize;
    relative?: number;
  },
): string {
  const { width, cell, gap = 0, gamma = 1, matrix = 8, relative = 0.35 } = options;
  if (points.length < 2 || width <= 0 || cell <= 0) return "";
  const size = Math.max(0.5, cell - gap);
  let top = Number.POSITIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  for (const p of points) {
    top = Math.min(top, p.y);
    bottom = Math.max(bottom, p.y0);
  }
  const span = Math.max(1, bottom - top);
  const parts: string[] = [];
  let seg = 0;
  const cols = Math.ceil(width / cell);
  for (let col = 0; col < cols; col++) {
    const x0 = col * cell;
    const cx = x0 + cell / 2;
    while (seg < points.length - 2 && (points[seg + 1]?.x ?? 0) < cx) seg++;
    const a = points[seg];
    const b = points[seg + 1];
    if (!(a && b) || cx < a.x - cell || cx > b.x + cell) continue;
    const t = b.x === a.x ? 0 : Math.min(1, Math.max(0, (cx - a.x) / (b.x - a.x)));
    const curveY = a.y + (b.y - a.y) * t;
    const baseY = a.y0 + (b.y0 - a.y0) * t;
    const depth = Math.max(1, baseY - curveY);
    // The rows are anchored to the plot, so the grid never shimmers.
    const rowStart = Math.floor(curveY / cell) - 1;
    const rowEnd = Math.ceil(baseY / cell);
    for (let row = rowStart; row <= rowEnd; row++) {
      const cy = row * cell + cell / 2;
      const height = Math.max(0, baseY - cy);
      const byHeight = (bottom - cy) / span;
      const byCurve = Math.min(1, height / depth);
      const density = shapeDensity(byHeight + (byCurve - byHeight) * relative, gamma);
      if (density > 0 && density > ditherThreshold(col, row, matrix)) {
        parts.push(cellPath(x0, row * cell, size));
      }
    }
  }
  return parts.join("");
}

type BarRect = {
  x: number;
  y: number;
  width: number;
  height: number;
  /** The edge on the value end, the densest. */
  dense: "top" | "bottom" | "start" | "end";
};

/**
 * The cells of one bar, relative to the bar: solid at the value end and thinning to nothing at the
 * base. The coordinates are local to the bar's top start corner, so the result can live in a
 * `<pattern>` of its own. `start` and `end` are the physical left and right sides of the drawing, so
 * a chart that mirrors in RTL passes the side its value end is on.
 */
function barDitherPath(
  bar: BarRect,
  options: {
    cell: number;
    gap?: number;
    gamma?: number;
    matrix?: DitherMatrixSize;
    from?: number;
    to?: number;
  },
): string {
  const { cell, gap = 0, gamma = 1, matrix = 8, from = 1, to = 0 } = options;
  const { width, height, dense } = bar;
  if (width <= 0 || height <= 0 || cell <= 0) return "";
  const vertical = dense === "top" || dense === "bottom";
  const length = vertical ? height : width;
  return ditherFieldPath({
    x: 0,
    y: 0,
    width,
    height,
    cell,
    gap,
    matrix,
    density: (cx, cy) => {
      let along = vertical ? cy : cx;
      if (dense === "bottom" || dense === "end") along = length - along;
      return rampDensity(along / length, from, to, gamma);
    },
  });
}

type DitherPatternKind = "flat" | "linear" | "radial" | "angular";
type DitherDirection = "down" | "up" | "right" | "left";

type DitherRamp = {
  kind: DitherPatternKind;
  from: number;
  to: number;
  direction: DitherDirection;
  /** The frame the ramp runs across, for `linear`. */
  frame: { x: number; y: number; width: number; height: number };
  /** `radial` and `angular`. */
  radius: number;
  innerRadius: number;
  startAngle: number;
  span: number;
  gamma: number;
};

/** The density of a `DitherPattern` at the middle of a cell. */
function ditherRampDensity(ramp: DitherRamp, cx: number, cy: number): number {
  switch (ramp.kind) {
    case "flat":
      return rampDensity(0, ramp.from, ramp.from, ramp.gamma);
    case "radial": {
      const t =
        (Math.hypot(cx, cy) - ramp.innerRadius) / Math.max(1, ramp.radius - ramp.innerRadius);
      return rampDensity(t, ramp.from, ramp.to, ramp.gamma);
    }
    case "angular": {
      const t = arcProgress(clockAngle(cx, cy), ramp.startAngle, ramp.span);
      return t > 1 ? 0 : rampDensity(t, ramp.from, ramp.to, ramp.gamma);
    }
    default: {
      const { frame } = ramp;
      let t: number;
      if (ramp.direction === "up") t = 1 - (cy - frame.y) / frame.height;
      else if (ramp.direction === "right") t = (cx - frame.x) / frame.width;
      else if (ramp.direction === "left") t = 1 - (cx - frame.x) / frame.width;
      else t = (cy - frame.y) / frame.height;
      return rampDensity(t, ramp.from, ramp.to, ramp.gamma);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Plot background
// ---------------------------------------------------------------------------------------------

/** The stops of an edge fade that is clear at both ends and solid between, `lengthPercent` per edge. */
function fadeMaskStops(lengthPercent: number): { offset: string; opacity: number }[] {
  const edge = Math.min(45, Math.max(0, lengthPercent));
  return [
    { offset: "0%", opacity: 0 },
    { offset: `${edge}%`, opacity: 1 },
    { offset: `${100 - edge}%`, opacity: 1 },
    { offset: "100%", opacity: 0 },
  ];
}

export {
  PATTERN_PRESET_IDS,
  PATTERN_PRESETS,
  areaDitherPath,
  arcProgress,
  barDitherPath,
  bayerMatrix,
  cellPath,
  clockAngle,
  ditherFieldPath,
  ditherRampDensity,
  ditherThreshold,
  fadeMaskStops,
  patternPresetArt,
  patternPresetTileSize,
  rampDensity,
  resolveDither,
  resolvePatternPresetId,
  shapeDensity,
};
export type {
  AreaColumnPoint,
  BarRect,
  DitherDirection,
  DitherFieldOptions,
  DitherMatrixSize,
  DitherOptions,
  DitherPatternKind,
  DitherRamp,
  PatternArt,
  PatternPresetFamily,
  PatternPresetId,
  PatternPresetName,
  ResolvedDither,
};
