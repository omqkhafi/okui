// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import {
  ChartAnchor,
  ChartPortal,
  RollingText,
  useChart,
  useChartActive,
  useChartPointer,
} from "@/components/okui/chart";
import { CHART_CHIP, CHART_CHIP_BOX, CHART_TICK } from "@/lib/okui/chart-core";
import {
  usePrefersReducedMotion,
  useSpringNumber,
  type ChartSpring,
} from "@/lib/okui/chart-motion";
import { cn } from "@/lib/utils";

type ChartCrosshairProps = {
  /** A line across the plot at the pointer. On by default. */
  horizontal?: boolean;
  /** A line down the plot. On by default. */
  vertical?: boolean;
  /** The vertical line stays on the nearest row instead of following the pointer. On by default. */
  snap?: boolean;
  /** The y axis the value is read from. The start axis by default. */
  yAxisId?: string;
  /** The edge the value pill sits at. It is the end edge for the axis with id `end`, and the start edge otherwise. */
  side?: "start" | "end";
  /** A pill on the y axis with the value at the pointer. On by default. */
  showValueLabel?: boolean;
  /** The digits of the pill roll as they change. Off by default, as the value changes with every move. */
  rollDigits?: boolean;
  /** How the value is written. Up to two digits after the point by default. */
  format?: Intl.NumberFormatOptions;
  /** Text before the value, such as `$`. */
  prefix?: string;
  /** Text after the value, such as `%`. */
  suffix?: string;
  /** Writes the value yourself. It wins over `format`, `prefix` and `suffix`. */
  formatValue?: (value: number) => string;
  /** The color of the lines. */
  stroke?: string;
  strokeDasharray?: string;
  strokeWidth?: number;
  /** The spring of the lines and the pill. */
  springConfig?: ChartSpring;
};

/**
 * A crosshair for a chart of prices: a line across at the pointer with its value in a pill on the y
 * axis, and a line down on the nearest row. The labels of the y axis step aside for the pill. Put it
 * beside a `ChartTooltip` with `showCrosshair={false}`.
 */
function ChartCrosshair(props: ChartCrosshairProps) {
  const { ready } = useChart();
  const pointer = useChartPointer();
  const active = useChartActive();
  if (!ready || (!pointer && !active)) return null;
  return <CrosshairBody {...props} />;
}

function CrosshairBody({
  horizontal = true,
  vertical = true,
  snap = true,
  yAxisId = "start",
  side = yAxisId === "end" ? "end" : "start",
  showValueLabel = true,
  rollDigits = false,
  format,
  prefix = "",
  suffix = "",
  formatValue,
  stroke = "var(--chart-crosshair, var(--border-strong))",
  strokeDasharray = "3 3",
  strokeWidth = 1,
  springConfig,
}: ChartCrosshairProps) {
  const { yScales, innerWidth, innerHeight, margin, box, positions, tag, store } = useChart();
  const pointer = useChartPointer();
  const active = useChartActive();
  const reduced = usePrefersReducedMotion();
  const scale = yScales[yAxisId] ?? yScales["start"]!;
  const inside =
    pointer !== null &&
    pointer.x >= 0 &&
    pointer.x <= innerWidth &&
    pointer.y >= 0 &&
    pointer.y <= innerHeight;
  // With the keyboard there is no pointer, so only the line down on the active row is drawn.
  const row = active ? positions[active.index] : undefined;
  const wantedX = (snap || !inside ? row : pointer?.x) ?? pointer?.x ?? 0;
  const x = useSpringNumber(wantedX, reduced, springConfig);
  const y = useSpringNumber(inside ? pointer.y : 0, reduced, springConfig);
  const pill = horizontal && showValueLabel && inside;
  React.useEffect(() => {
    store.set({ valuePill: pill ? { yAxisId, y } : null });
  }, [store, pill, yAxisId, y]);
  React.useEffect(() => () => store.set({ valuePill: null }), [store]);
  const write = React.useMemo(() => {
    if (formatValue) return formatValue;
    const numbers = new Intl.NumberFormat(`${tag}-u-nu-latn`, {
      maximumFractionDigits: 2,
      ...format,
    });
    return (value: number) => `${prefix}${numbers.format(value)}${suffix}`;
  }, [formatValue, tag, format, prefix, suffix]);
  const text = write(scale.invert(y));
  return (
    <>
      <ChartPortal slot="overlay">
        <g
          aria-hidden="true"
          data-slot="chart-axis-crosshair"
          pointerEvents="none"
          shapeRendering="crispEdges"
          stroke={stroke}
          strokeDasharray={strokeDasharray}
          strokeWidth={strokeWidth}
        >
          {horizontal && inside ? <line x1={0} x2={innerWidth} y1={y} y2={y} /> : null}
          {vertical ? <line x1={x} x2={x} y1={0} y2={innerHeight} /> : null}
        </g>
      </ChartPortal>
      <ChartPortal slot="html">
        {pill ? (
          <ChartAnchor
            inline={side === "start" ? margin.start + 2 : margin.start + innerWidth - 2}
            top={box.y + y}
            align={side === "start" ? "end" : "start"}
            className="z-(--ok-z-float)"
          >
            <span
              aria-hidden="true"
              data-slot="chart-value-pill"
              className={cn(
                CHART_CHIP,
                CHART_TICK,
                CHART_CHIP_BOX,
                "pointer-events-none -translate-y-1/2",
              )}
            >
              <bdi dir="ltr">{rollDigits ? <RollingText text={text} /> : text}</bdi>
            </span>
          </ChartAnchor>
        ) : null}
      </ChartPortal>
    </>
  );
}

export { ChartCrosshair };
export type { ChartCrosshairProps };
