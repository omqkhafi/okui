// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { ChartPortal, useChart, useChartActive, useSeries } from "@/components/okui/chart";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  CHART_TICK,
  DEFAULT_Y_AXIS_ID,
  linePath,
  readNumber,
  type Curve,
  type PlotPoint,
} from "@/lib/okui/chart-core";
import { cn } from "@/lib/utils";

const PROFIT_COLOR = "var(--chart-positive, var(--color-emerald-500))";
const LOSS_COLOR = "var(--chart-negative, var(--color-red-500))";
// How strong the other side stays while one side is pointed at.
const DIM_OPACITY = 0.25;

type ProfitLossSide = "profit" | "loss";

/** The color of a value: the profit color at zero or above, the loss color below. */
function profitLossColor(value: number, positive = PROFIT_COLOR, negative = LOSS_COLOR) {
  return value >= 0 ? positive : negative;
}

type ProfitLossLineProps = {
  /** The key of the value in each row. */
  dataKey: string;
  /** The name in the tooltip and the table. "Profit and loss" by default. */
  label?: string;
  yAxisId?: string;
  /** It is 2.5 by default. */
  strokeWidth?: number;
  /** The color at zero and above. */
  positiveColor?: string;
  /** The color below zero. */
  negativeColor?: string;
  /** The shape between points. `linear` by default. */
  curve?: Curve;
  /** Fades the line out at its ends: both, or only the start or the end. */
  fadeEdges?: boolean | "start" | "end";
  /** The side to bring forward, as a `ProfitLossLegend` reports it. The active point's side by default. */
  hovered?: ProfitLossSide | null;
};

/**
 * A line colored by the sign of its values. It is one path drawn twice and clipped above and below zero,
 * so a smooth curve stays smooth through each crossing and the color changes exactly at zero. It registers
 * the series itself: use it in place of a `Line`, not with one.
 */
function ProfitLossLine({
  dataKey,
  label,
  yAxisId = DEFAULT_Y_AXIS_ID,
  strokeWidth = 2.5,
  positiveColor = PROFIT_COLOR,
  negativeColor = LOSS_COLOR,
  curve = "linear",
  fadeEdges = false,
  hovered = null,
}: ProfitLossLineProps) {
  const messages = useMessages();
  const chart = useChart();
  const active = useChartActive();
  const id = React.useId().replaceAll(":", "");
  useSeries({
    dataKey,
    label: label ?? messages.chartProfitLoss,
    color: positiveColor,
    kind: "line",
    yAxisId,
  });
  const { data, positions, plotted, yScales, innerWidth, innerHeight, rtl, hiddenKeys, ready } =
    chart;

  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
  const d = React.useMemo(() => {
    const top = plotted[dataKey]?.top ?? [];
    const points: PlotPoint[] = positions.map((x, index) => {
      const value = top[index] ?? null;
      return { x, y: value === null || !scale ? null : scale(value) };
    });
    return linePath(points, curve, true);
  }, [positions, plotted, scale, dataKey, curve]);

  if (!ready || !scale || hiddenKeys.has(dataKey)) return null;

  const current = active ? readNumber(data[active.index] ?? {}, dataKey) : null;
  const focused: ProfitLossSide | null =
    hovered ?? (current === null ? null : current >= 0 ? "profit" : "loss");
  const zero = Math.min(innerHeight, Math.max(0, scale(0)));
  // Room for round caps and a curve that overshoots at the edges of the plot.
  const bleed = strokeWidth * 4;
  const fadeStart = fadeEdges === true || fadeEdges === "start";
  const fadeEnd = fadeEdges === true || fadeEdges === "end";
  const faded = fadeStart || fadeEnd;
  const sides = [
    { side: "profit" as const, color: positiveColor, y: -bleed, height: zero + bleed },
    { side: "loss" as const, color: negativeColor, y: zero, height: innerHeight + bleed - zero },
  ];

  return (
    <ChartPortal slot="series">
      <g data-slot="chart-profit-loss" data-series={dataKey}>
        <defs>
          {sides.map((entry) => (
            <React.Fragment key={entry.side}>
              <clipPath id={`${id}-clip-${entry.side}`}>
                <rect
                  x={-bleed}
                  y={entry.y}
                  width={innerWidth + bleed * 2}
                  height={Math.max(0, entry.height)}
                />
              </clipPath>
              {faded ? (
                <linearGradient
                  id={`${id}-fade-${entry.side}`}
                  gradientUnits="userSpaceOnUse"
                  x1={rtl ? innerWidth : 0}
                  x2={rtl ? 0 : innerWidth}
                  y1={0}
                  y2={0}
                >
                  {(
                    [
                      [0, fadeStart ? 0 : 1],
                      [0.15, 1],
                      [0.85, 1],
                      [1, fadeEnd ? 0 : 1],
                    ] as const
                  ).map(([offset, opacity]) => (
                    <stop
                      key={offset}
                      offset={offset}
                      style={{ stopColor: entry.color, stopOpacity: opacity }}
                    />
                  ))}
                </linearGradient>
              ) : null}
            </React.Fragment>
          ))}
        </defs>
        {sides.map((entry) => (
          <g
            key={entry.side}
            data-side={entry.side}
            clipPath={`url(#${id}-clip-${entry.side})`}
            opacity={focused !== null && focused !== entry.side ? DIM_OPACITY : 1}
            className="transition-opacity duration-(--ok-dur-hover) motion-reduce:transition-none"
          >
            <path
              d={d}
              fill="none"
              stroke={faded ? `url(#${id}-fade-${entry.side})` : entry.color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </g>
    </ChartPortal>
  );
}

type ProfitLossLegendProps = {
  /** Called with the side under the pointer or the focus, and `null` when it leaves. */
  onHoverChange?: (side: ProfitLossSide | null) => void;
  positiveColor?: string;
  negativeColor?: string;
  className?: string;
};

/** The key of a `ProfitLossLine`: one item for each side. Pointing at one brings its side forward. */
function ProfitLossLegend({
  onHoverChange,
  positiveColor = PROFIT_COLOR,
  negativeColor = LOSS_COLOR,
  className,
}: ProfitLossLegendProps) {
  const messages = useMessages();
  const items = [
    { side: "profit" as const, label: messages.chartProfit, color: positiveColor },
    { side: "loss" as const, label: messages.chartLoss, color: negativeColor },
  ];
  return (
    <ul
      data-slot="chart-profit-loss-legend"
      className={cn(CHART_TICK, "flex w-full flex-wrap justify-center gap-4", className)}
      onPointerLeave={() => onHoverChange?.(null)}
    >
      {items.map((item) => (
        <li
          key={item.side}
          className="flex items-center gap-2"
          onPointerEnter={() => onHoverChange?.(item.side)}
        >
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-full"
            style={{ background: item.color }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export { ProfitLossLegend, ProfitLossLine, profitLossColor };
export type { ProfitLossLegendProps, ProfitLossLineProps, ProfitLossSide };
