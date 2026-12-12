// SPDX-License-Identifier: Apache-2.0
"use client";

import { ChartPortal, useChart, useChartSelection } from "@/components/okui/chart";

// Shade and mark the range a `selectable` chart has selected. They work in any chart built on `Chart`.

type SegmentBackgroundProps = {
  /** The fill of the selected stretch. A faint tone of the text color by default. */
  fill?: string;
};

/** Shades the stretch of the plot between the first and the last selected point. Needs `selectable` on the chart. */
function SegmentBackground({ fill }: SegmentBackgroundProps) {
  const { positions, innerHeight, ready } = useChart();
  const selection = useChartSelection();
  if (!ready || !selection || selection.from === selection.to) return null;
  const a = positions[selection.from] ?? 0;
  const b = positions[selection.to] ?? 0;
  return (
    <ChartPortal slot="grid">
      <rect
        aria-hidden="true"
        data-slot="chart-segment"
        x={Math.min(a, b)}
        y={0}
        width={Math.abs(b - a)}
        height={innerHeight}
        fill={fill ?? "color-mix(in oklab, var(--foreground) 8%, transparent)"}
      />
    </ChartPortal>
  );
}

type SegmentLineProps = {
  /** Which end of the selection it marks: the one at the start edge, or the one at the end edge. */
  edge: "start" | "end";
  stroke?: string;
  strokeWidth?: number;
  /** Solid or dashed. Dashed by default. */
  variant?: "dashed" | "solid";
};

/** A line at one end of the selected stretch. `edge="start"` is the earlier point, whichever way the page reads. */
function SegmentLine({ edge, stroke, strokeWidth = 1, variant = "dashed" }: SegmentLineProps) {
  const { positions, innerHeight, ready } = useChart();
  const selection = useChartSelection();
  if (!ready || !selection || selection.from === selection.to) return null;
  const x = positions[edge === "start" ? selection.from : selection.to] ?? 0;
  return (
    <ChartPortal slot="overlay">
      <line
        aria-hidden="true"
        data-slot="chart-segment-line"
        x1={x}
        x2={x}
        y1={0}
        y2={innerHeight}
        stroke={stroke ?? "var(--border-strong)"}
        strokeWidth={strokeWidth}
        strokeDasharray={variant === "dashed" ? "4 4" : undefined}
      />
    </ChartPortal>
  );
}

export { SegmentBackground, SegmentLine };
export type { SegmentBackgroundProps, SegmentLineProps };
