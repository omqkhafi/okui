// SPDX-License-Identifier: Apache-2.0

import type * as React from "react";

import { patternPresetArt, type PatternPresetId } from "@/lib/okui/chart-fills";

type PatternTileProps = {
  /** Unique id. Reference it as `fill="url(#id)"`. Ids are global to the document, so build one with `useId()` when a chart can appear twice. */
  id: string;
  /** The artwork of one tile. Paint it with `currentColor` so `color` drives it. */
  children: React.ReactNode;
  /** The size of the artwork's own square. 48 by default. */
  size?: number;
  /** Multiplies the size the tile is drawn at. 1 by default. */
  scale?: number;
  /** The color the artwork takes as `currentColor`. */
  color?: string;
  /** The opacity of the artwork, not of the background. 1 by default. */
  opacity?: number;
  /** A solid fill painted under the artwork in each tile. */
  background?: string;
};

/**
 * A square pattern made of artwork you draw in a `size` by `size` box. Put it among the children of
 * a chart and point a `fill` at it.
 */
function PatternTile({
  id,
  children,
  size = 48,
  scale = 1,
  color = "var(--foreground)",
  opacity = 1,
  background,
}: PatternTileProps) {
  const tile = size * scale;
  return (
    <defs>
      <pattern
        data-slot="pattern-tile"
        height={tile}
        id={id}
        patternUnits="userSpaceOnUse"
        viewBox={`0 0 ${size} ${size}`}
        width={tile}
      >
        {background ? <rect fill={background} height={size} width={size} /> : null}
        <g opacity={opacity} style={{ color }}>
          {children}
        </g>
      </pattern>
    </defs>
  );
}

type PatternPresetOptions = {
  /** The color of the artwork. The text color by default, so a pattern reads in light and dark. */
  color?: string;
  /** Multiplies the size of a tile. The width of a line grows with it. 1 by default. */
  scale?: number;
  /** The width of the lines of a line preset, in tile units. 1 by default. */
  strokeWidth?: number;
  /** The opacity of the artwork, not of the tile's background. 1 by default. */
  opacity?: number;
  /** A solid fill painted under the artwork in each tile. */
  tileBackground?: string;
};

type PatternPresetProps = PatternPresetOptions & {
  /** Unique id. Reference it as `fill="url(#id)"`. */
  id: string;
  /** The preset to draw. `diagonal-up` by default. */
  preset?: PatternPresetId;
};

/** The `<pattern>` of a preset as a node, for where a component cannot be used. `none` gives `null`. */
function renderPatternPreset(
  preset: PatternPresetId,
  id: string,
  options: PatternPresetOptions = {},
): React.ReactNode {
  const art = patternPresetArt(preset);
  if (!art) return null;
  return (
    <PatternTile
      background={options.tileBackground}
      color={options.color}
      id={id}
      opacity={options.opacity}
      scale={options.scale}
      size={art.size}
    >
      {art.fill ? <path d={art.fill} fill="currentColor" /> : null}
      {art.stroke ? (
        <path
          d={art.stroke}
          fill="none"
          stroke="currentColor"
          strokeWidth={options.strokeWidth ?? 1}
        />
      ) : null}
    </PatternTile>
  );
}

/**
 * The definition of a pattern: one of the presets drawn in one color. Put it among the children of
 * a chart, give it an `id`, and point a `fill` at it. A pattern marks a series without color, so a
 * reader who cannot tell the colors apart can still tell the series.
 */
function PatternPreset({ id, preset = "diagonal-up", ...options }: PatternPresetProps) {
  return <>{renderPatternPreset(preset, id, options)}</>;
}

export { PatternPreset, PatternTile, renderPatternPreset };
export type { PatternPresetOptions, PatternPresetProps, PatternTileProps };
