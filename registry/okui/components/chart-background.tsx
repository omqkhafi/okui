// SPDX-License-Identifier: Apache-2.0

import * as React from "react";

import { ChartPortal, useChart } from "@/components/okui/chart";
import { renderPatternPreset, type PatternPresetOptions } from "@/components/okui/chart-patterns";
import { fadeMaskStops, type PatternPresetId } from "@/lib/okui/chart-fills";

type BackgroundLayerProps = PatternPresetOptions & {
  /** The pattern to fill the plot with. `none` draws nothing. `diagonal-up` by default. */
  pattern?: PatternPresetId;
  /** Whether the plot is filled at all. `true` by default. */
  showFill?: boolean;
  /** Fades the pattern out at the start and end edges of the plot. `true` by default. */
  fadeInline?: boolean;
  /** Fades the pattern out at the top and the bottom of the plot. `true` by default. */
  fadeBlock?: boolean;
  /** The size of each fade, as a percent of the plot's width, per edge, 0 to 45. 10 by default. */
  fadeInlineLength?: number;
  /** The size of each fade, as a percent of the plot's height, per edge, 0 to 45. 10 by default. */
  fadeBlockLength?: number;
  /** The size of the plot in px. */
  width: number;
  height: number;
};

/**
 * A pattern for the plot of a chart that has no grid. Both fades are symmetric, so the pattern
 * reads the same mirrored. It is decoration: it carries no data and is hidden from assistive
 * technology.
 */
function BackgroundLayer({
  pattern = "diagonal-up",
  color = "var(--border)",
  showFill = true,
  fadeInline = true,
  fadeBlock = true,
  fadeInlineLength = 10,
  fadeBlockLength = 10,
  width,
  height,
  opacity = 1,
  scale,
  strokeWidth,
  tileBackground,
}: BackgroundLayerProps) {
  const uid = React.useId().replaceAll(":", "");
  const patternId = `ok-bg-${uid}`;
  const inlineId = `ok-bg-i-${uid}`;
  const blockId = `ok-bg-b-${uid}`;
  const bothId = `ok-bg-ib-${uid}`;

  if (pattern === "none" || !showFill || width <= 0 || height <= 0) return null;
  const node = renderPatternPreset(pattern, patternId, {
    color,
    scale,
    strokeWidth,
    tileBackground,
  });
  if (!node) return null;

  let mask: string | undefined;
  if (fadeInline && fadeBlock) mask = `url(#${bothId})`;
  else if (fadeInline) mask = `url(#${inlineId})`;
  else if (fadeBlock) mask = `url(#${blockId})`;

  const stops = (length: number) =>
    fadeMaskStops(length).map((stop) => (
      <stop
        key={stop.offset}
        offset={stop.offset}
        style={{ stopColor: "var(--foreground)", stopOpacity: stop.opacity }}
      />
    ));

  return (
    <g aria-hidden="true" data-slot="chart-background" pointerEvents="none">
      <defs>
        {fadeInline ? (
          <>
            <linearGradient id={`${inlineId}-g`} x1="0%" x2="100%" y1="0%" y2="0%">
              {stops(fadeInlineLength)}
            </linearGradient>
            <mask id={inlineId} style={{ maskType: "alpha" }}>
              <rect fill={`url(#${inlineId}-g)`} height={height} width={width} x={0} y={0} />
            </mask>
          </>
        ) : null}
        {fadeBlock ? (
          <>
            <linearGradient id={`${blockId}-g`} x1="0%" x2="0%" y1="0%" y2="100%">
              {stops(fadeBlockLength)}
            </linearGradient>
            <mask id={blockId} style={{ maskType: "alpha" }}>
              <rect fill={`url(#${blockId}-g)`} height={height} width={width} x={0} y={0} />
            </mask>
          </>
        ) : null}
        {fadeInline && fadeBlock ? (
          <mask id={bothId} style={{ maskType: "alpha" }}>
            <g mask={`url(#${inlineId})`}>
              <rect fill={`url(#${blockId}-g)`} height={height} width={width} x={0} y={0} />
            </g>
          </mask>
        ) : null}
        {node}
      </defs>
      <rect
        fill={`url(#${patternId})`}
        height={height}
        mask={mask}
        opacity={opacity}
        width={width}
        x={0}
        y={0}
      />
    </g>
  );
}

type BackgroundProps = Omit<BackgroundLayerProps, "width" | "height">;

/**
 * Fills the plot of a chart that has no grid with a pattern. Use it in place of `Grid`: a textured
 * plot instead of reference lines. It sits behind the series and fades out at its edges.
 */
function Background(props: BackgroundProps) {
  const { innerWidth, innerHeight, ready } = useChart();
  if (!ready) return null;
  return (
    <ChartPortal slot="grid">
      <BackgroundLayer {...props} width={innerWidth} height={innerHeight} />
    </ChartPortal>
  );
}

export { Background, BackgroundLayer };
export type { BackgroundLayerProps, BackgroundProps };
