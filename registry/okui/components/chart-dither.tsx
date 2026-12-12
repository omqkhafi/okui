// SPDX-License-Identifier: Apache-2.0

import * as React from "react";

import {
  ditherFieldPath,
  ditherRampDensity,
  type DitherDirection,
  type DitherMatrixSize,
  type DitherPatternKind,
  type DitherRamp,
} from "@/lib/okui/chart-fills";

type DitherPatternProps = {
  /** Unique id. Reference it as `fill="url(#id)"`. With `colors`, the ids are `${id}-0`, `${id}-1` and so on. */
  id: string;
  /**
   * How the density changes across the shape. `linear`, the default, runs a ramp across a frame in
   * `direction`. `flat` is one tone everywhere. `radial` runs from the middle out, for pies and
   * gauges. `angular` runs round the circle, for rings.
   */
  kind?: DitherPatternKind;
  /** The ink. The text color by default. */
  color?: string;
  /** One pattern for each color, sharing the same dither. */
  colors?: readonly string[];
  /** The density, 0 to 1, at the start of the ramp. The tone of `flat`. 1 for `linear`, 0 for `radial` and `angular`, 0.5 for `flat`. */
  from?: number;
  /** The density at the end of the ramp. 0 for `linear`, 1 for `radial` and `angular`. */
  to?: number;
  /** `linear` only: the way the ramp runs. `down` is dense at the top. */
  direction?: DitherDirection;
  /** `radial` and `angular`: the outer radius in px. The shape is drawn round 0, 0. */
  radius?: number;
  /** `radial` only: where the ramp starts, in px. 0 by default. */
  innerRadius?: number;
  /** `angular` only: where the ramp starts, in radians from 12 o'clock, clockwise. 0 by default. */
  startAngle?: number;
  /** `angular` only: how long the ramp is, in radians. Past it the pattern is empty. A full circle by default. */
  span?: number;
  /** `linear`: the size of the frame the ramp runs across, in px. 200 by default. */
  width?: number;
  height?: number;
  /** Cell pitch in px. 3 by default. */
  cell?: number;
  /** The gap between cells in px. 0 by default. */
  gap?: number;
  /** Exponent on the density: above 1 thins the dither, below 1 thickens it. 1 by default. */
  gamma?: number;
  /** Bayer matrix size. 8 by default. */
  matrix?: DitherMatrixSize;
};

const TAU = Math.PI * 2;
const FALLBACK = 200;
const FROM: Record<DitherPatternKind, number> = { flat: 0.5, linear: 1, radial: 0, angular: 0 };

/**
 * A dither as a fill: cells whose density ramps across a shape, like a gradient that breaks into
 * pixels. Put it among the children of a chart and point any `fill` at it. The cells are one path,
 * so keep `cell` at 2 or more on a large chart. A dither is decoration: keep a tooltip, a legend or
 * labels for the values.
 */
function DitherPattern({
  id,
  kind = "linear",
  color = "var(--foreground)",
  colors,
  from,
  to,
  direction = "down",
  radius = FALLBACK / 2,
  innerRadius = 0,
  startAngle = 0,
  span = TAU,
  width = FALLBACK,
  height = FALLBACK,
  cell = 3,
  gap = 0,
  gamma = 1,
  matrix = 8,
}: DitherPatternProps) {
  const polar = kind === "radial" || kind === "angular";
  const vertical = direction === "down" || direction === "up";
  const tile = cell * matrix;
  const r = Math.max(1, radius);

  // A flat dither and a ramp across one axis repeat along the other, so the path stays small.
  const frame = React.useMemo(() => {
    if (polar) {
      const half = Math.ceil(r) + cell;
      return { x: -half, y: -half, width: half * 2, height: half * 2 };
    }
    if (kind === "flat") return { x: 0, y: 0, width: tile, height: tile };
    return vertical
      ? { x: 0, y: 0, width: tile, height: Math.max(1, height) }
      : { x: 0, y: 0, width: Math.max(1, width), height: tile };
  }, [cell, height, kind, polar, r, tile, vertical, width]);

  const d = React.useMemo(() => {
    const ramp: DitherRamp = {
      kind,
      from: from ?? FROM[kind],
      to: to ?? (kind === "linear" ? 0 : 1),
      direction,
      frame: { x: 0, y: 0, width: Math.max(1, width), height: Math.max(1, height) },
      radius: r,
      innerRadius,
      startAngle,
      span,
      gamma,
    };
    return ditherFieldPath({
      ...frame,
      cell,
      gap,
      matrix,
      density: (cx, cy) => ditherRampDensity(ramp, cx, cy),
    });
  }, [
    cell,
    direction,
    frame,
    from,
    gamma,
    gap,
    height,
    innerRadius,
    kind,
    matrix,
    r,
    span,
    startAngle,
    to,
    width,
  ]);

  const entries = colors ? colors.map((c, i) => ({ id: `${id}-${i}`, color: c })) : [{ id, color }];
  // Several colors of a polar shape share one mask, so the path is not repeated for each of them.
  const shared = entries.length > 1 && polar;
  const maskId = `${id}-mask`;

  return (
    <defs>
      {shared ? (
        <mask
          height={frame.height}
          style={{ maskType: "alpha" }}
          id={maskId}
          maskUnits="userSpaceOnUse"
          width={frame.width}
          x={0}
          y={0}
        >
          <path
            d={d}
            fill="var(--foreground)"
            shapeRendering="crispEdges"
            transform={`translate(${-frame.x} ${-frame.y})`}
          />
        </mask>
      ) : null}
      {entries.map((entry) => (
        <pattern
          data-slot="dither-pattern"
          height={frame.height}
          id={entry.id}
          key={entry.id}
          patternUnits="userSpaceOnUse"
          width={frame.width}
          x={frame.x}
          y={frame.y}
        >
          {shared ? (
            <rect
              fill={entry.color}
              height={frame.height}
              mask={`url(#${maskId})`}
              width={frame.width}
            />
          ) : (
            <path
              d={d}
              fill={entry.color}
              shapeRendering="crispEdges"
              transform={`translate(${-frame.x} ${-frame.y})`}
            />
          )}
        </pattern>
      ))}
    </defs>
  );
}

export { DitherPattern };
export type { DitherPatternProps };
