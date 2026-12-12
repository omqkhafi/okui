// SPDX-License-Identifier: Apache-2.0

import type { Direction } from "@/lib/okui/chart-core";

// The maths of a funnel chart with no DOM: the path of a stage, the halo rings round it, where the
// stages, bands and grid lines sit in an LTR or an RTL page, and the keys that move from stage to
// stage. A horizontal funnel runs from the start edge to the end edge, so in an RTL page its drawing
// is mirrored. A vertical funnel is symmetric round its middle, so the page direction changes nothing
// in its shapes.

type FunnelOrientation = "horizontal" | "vertical";

/**
 * The path of one stage of a horizontal funnel: it narrows from `normStart` to `normEnd`, both a share
 * of the first value, over `segW` pixels in a box `height` pixels high. With `rtl` it is mirrored,
 * starting at x = `segW`.
 */
function hSegmentPath(
  normStart: number,
  normEnd: number,
  segW: number,
  height: number,
  layerScale: number,
  straight = false,
  rtl = false,
): string {
  const my = height / 2;
  const h0 = normStart * height * 0.44 * layerScale;
  const h1 = normEnd * height * 0.44 * layerScale;
  const x = (value: number) => (rtl ? segW - value : value);

  if (straight) {
    return `M ${x(0)} ${my - h0} L ${x(segW)} ${my - h1} L ${x(segW)} ${my + h1} L ${x(0)} ${my + h0} Z`;
  }

  const cx = segW * 0.55;
  const top = `M ${x(0)} ${my - h0} C ${x(cx)} ${my - h0}, ${x(segW - cx)} ${my - h1}, ${x(segW)} ${my - h1}`;
  const bot = `L ${x(segW)} ${my + h1} C ${x(segW - cx)} ${my + h1}, ${x(cx)} ${my + h0}, ${x(0)} ${my + h0}`;
  return `${top} ${bot} Z`;
}

/** The path of one stage of a vertical funnel, narrowing downwards over `segH` pixels in a box `width` wide. */
function vSegmentPath(
  normStart: number,
  normEnd: number,
  segH: number,
  width: number,
  layerScale: number,
  straight = false,
): string {
  const mx = width / 2;
  const w0 = normStart * width * 0.44 * layerScale;
  const w1 = normEnd * width * 0.44 * layerScale;

  if (straight) {
    return `M ${mx - w0} 0 L ${mx - w1} ${segH} L ${mx + w1} ${segH} L ${mx + w0} 0 Z`;
  }

  const cy = segH * 0.55;
  const left = `M ${mx - w0} 0 C ${mx - w0} ${cy}, ${mx - w1} ${segH - cy}, ${mx - w1} ${segH}`;
  const right = `L ${mx + w1} ${segH} C ${mx + w1} ${segH - cy}, ${mx + w0} ${cy}, ${mx + w0} 0`;
  return `${left} ${right} Z`;
}

/**
 * The series a color names, 0 to 4 for `chart-1` to `chart-5` or `var(--chart-N)`, or `null` for any
 * other color. A theme's chart tokens run from light to dark in one set for both modes, so drawn as
 * they are the ends of the set can not be seen on the page. A funnel draws them as the series color of
 * the same place, which `--ok-series-N` and the palette decide.
 */
function seriesSlot(color: string): number | null {
  const match = /^(?:chart-([1-5])|var\(\s*--chart-([1-5])\s*\))$/.exec(color.trim());
  return match ? Number(match[1] ?? match[2]) - 1 : null;
}

/** The halo rings of a stage, outermost first: each a little narrower and more opaque than the last. */
function funnelRings(layers: number): { scale: number; opacity: number }[] {
  return Array.from({ length: layers }, (_, l) => ({
    scale: 1 - (l / layers) * 0.35,
    opacity: 0.18 + (l / (layers - 1 || 1)) * 0.65,
  }));
}

/** How far a ring of a hovered stage grows across the funnel: the innermost one by 12%. */
function ringHoverScale(ringIndex: number, totalRings: number): number {
  return 1 + (ringIndex / Math.max(totalRings - 1, 1)) * 0.12;
}

/** The spring of a ring on hover: each ring inward is a little softer. Held above zero past five rings. */
function ringSpring(ringIndex: number) {
  return {
    type: "spring" as const,
    stiffness: Math.max(60, 300 - ringIndex * 60),
    damping: Math.max(12, 24 - ringIndex * 3),
  };
}

/** Each stage as a share of the first one, which is 100%. All zero when the first value is not above 0. */
function funnelNorms(values: readonly number[]): number[] {
  const max = values[0] ?? 0;
  return values.map((value) => (max > 0 ? value / max : 0));
}

/** The length of one stage along the funnel: the box less the gaps, shared equally. */
function segmentLength(total: number, count: number, gap: number): number {
  return count > 0 ? (total - gap * (count - 1)) / count : 0;
}

type Rect = { x: number; y: number; width: number; height: number };

type GridInput = {
  count: number;
  width: number;
  height: number;
  gap: number;
  orientation: FunnelOrientation;
  dir: Direction;
};

/** The background bands, behind every other stage, starting with the first. */
function gridBands({ count, width, height, gap, orientation, dir }: GridInput): Rect[] {
  const horizontal = orientation === "horizontal";
  const length = segmentLength(horizontal ? width : height, count, gap);
  const bands: Rect[] = [];
  for (let i = 0; i < count; i += 2) {
    const at = (length + gap) * i;
    if (horizontal) {
      const x = dir === "rtl" ? width - at - length : at;
      bands.push({ x, y: 0, width: length, height });
    } else {
      bands.push({ x: 0, y: at, width, height: length });
    }
  }
  return bands;
}

/** The grid lines, one in the middle of each gap. */
function gridLines({ count, width, height, gap, orientation, dir }: GridInput) {
  const horizontal = orientation === "horizontal";
  const length = segmentLength(horizontal ? width : height, count, gap);
  return Array.from({ length: Math.max(0, count - 1) }, (_, i) => {
    const at = length * (i + 1) + gap * i + gap / 2;
    if (!horizontal) return { x1: 0, x2: width, y1: at, y2: at };
    const x = dir === "rtl" ? width - at : at;
    return { x1: x, x2: x, y1: 0, y2: height };
  });
}

/**
 * The stage a key moves the focus to, or `null` for a key that does not move it. The arrow that points
 * along the funnel goes to the next stage: the one toward the end edge of the page in a horizontal
 * funnel, or down in a vertical one. Home and End go to the first and last stage.
 */
function funnelMove(
  key: string,
  current: number | null,
  count: number,
  orientation: FunnelOrientation,
  dir: Direction,
): number | null {
  if (count <= 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const horizontal = orientation === "horizontal";
  const next = horizontal ? (dir === "rtl" ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
  const previous = horizontal ? (dir === "rtl" ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
  if (key !== next && key !== previous) return null;
  if (current === null) return 0;
  return Math.min(count - 1, Math.max(0, current + (key === next ? 1 : -1)));
}

export {
  funnelMove,
  funnelNorms,
  funnelRings,
  gridBands,
  gridLines,
  hSegmentPath,
  ringHoverScale,
  ringSpring,
  segmentLength,
  seriesSlot,
  vSegmentPath,
};
export type { FunnelOrientation };
