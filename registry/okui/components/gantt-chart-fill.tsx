// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { useChartLegendItem } from "@/components/okui/chart-legend";
import { PatternPreset } from "@/components/okui/chart-patterns";
import type { PatternPresetId } from "@/lib/okui/chart-fills";
import { cn } from "@/lib/utils";

// How one segment `kind` of a Gantt chart looks, shared by the bars, the legend swatches and the
// tooltip. Layers paint bottom to top: the fill (`gradient` or `color`), then `pattern`, then `stroke`.

type GanttGradient = {
  from: string;
  to: string;
  /** CSS angle in degrees. By default it runs toward the end edge. */
  angle?: number;
};

type GanttKindConfig = {
  /** The name in the legend and the tooltip. The kind key by default. */
  label?: string;
  /** A solid fill, any CSS color. */
  color?: string;
  /** A linear gradient fill (wins over `color`); a CSS gradient string also works. */
  gradient?: GanttGradient | string;
  /** The fill opacity, 0 to 1. 1 by default. */
  opacity?: number;
  /** A pattern preset drawn over the fill. It never stretches with the bar. */
  pattern?: PatternPresetId;
  /** The color of the pattern. `color` by default, else the muted foreground. */
  patternColor?: string;
  /** The scale of a pattern tile. 1 by default. */
  patternScale?: number;
  /** The width of the lines of a line preset. 1.25 by default. */
  patternStrokeWidth?: number;
  /** The color of a 1px outline. */
  stroke?: string;
  /** The style of the outline. Solid by default. */
  strokeStyle?: "solid" | "dashed";
  /** A class for the segment element. */
  className?: string;
};

/** The look of each segment `kind`. `default` styles segments with no kind. */
type GanttConfig = Record<string, GanttKindConfig>;

const GANTT_DEFAULT_COLOR =
  "color-mix(in oklab, var(--chart-foreground-muted, var(--muted-foreground)) 32%, transparent)";
const GANTT_PATTERN_DEFAULT_COLOR =
  "color-mix(in oklab, var(--chart-foreground-muted, var(--muted-foreground)) 55%, transparent)";

const FALLBACK_KIND: GanttKindConfig = { color: GANTT_DEFAULT_COLOR };

/** The config for a kind (falls back to `config.default`, then a neutral fill). */
function ganttKind(config: GanttConfig, kind: string | undefined): GanttKindConfig {
  return (kind ? config[kind] : undefined) ?? config.default ?? FALLBACK_KIND;
}

/** A gradient runs toward the end edge of the page, so it mirrors in an RTL page. */
function gradientCss(gradient: GanttGradient | string, rtl: boolean): string {
  if (typeof gradient === "string") return gradient;
  const angle = gradient.angle ?? 90;
  return `linear-gradient(${rtl ? -angle : angle}deg, ${gradient.from}, ${gradient.to})`;
}

/** One color that stands for a kind (legend dots, the tooltip's status dot). */
function ganttKindColor(kind: GanttKindConfig): string {
  if (kind.color) return kind.color;
  if (kind.gradient && typeof kind.gradient !== "string") return kind.gradient.from;
  return kind.patternColor ?? kind.stroke ?? GANTT_DEFAULT_COLOR;
}

/** The inline style of the fill and stroke layers of a segment. */
function ganttFillStyle(kind: GanttKindConfig, rtl = false): React.CSSProperties {
  let background: string | undefined;
  if (kind.gradient) {
    background = gradientCss(kind.gradient, rtl);
  } else if (kind.color) {
    // A patterned kind with a color gets a faint wash of it under the pattern.
    background = kind.pattern ? `color-mix(in oklab, ${kind.color} 14%, transparent)` : kind.color;
  } else if (kind.pattern) {
    background = "color-mix(in oklab, var(--chart-foreground, var(--foreground)) 6%, transparent)";
  } else if (!kind.stroke) {
    background = GANTT_DEFAULT_COLOR;
  }
  return {
    background,
    opacity: kind.opacity,
    ...(kind.stroke
      ? {
          borderWidth: 1,
          borderStyle: kind.strokeStyle ?? "solid",
          borderColor: kind.stroke,
        }
      : null),
  };
}

/** The `<pattern>` definition of one kind (render inside an `<svg>`). */
function GanttPatternDef({ id, kind }: { id: string; kind: GanttKindConfig }) {
  if (!kind.pattern) return null;
  return (
    <PatternPreset
      color={kind.patternColor ?? kind.color ?? GANTT_PATTERN_DEFAULT_COLOR}
      id={id}
      preset={kind.pattern}
      scale={kind.patternScale}
      strokeWidth={kind.patternStrokeWidth ?? 1.25}
    />
  );
}

/**
 * The pattern over a segment. The SVG has a fixed height, centered, and the segment clips it, so a
 * taller or shorter bar shows more or less pattern instead of stretching or sliding it.
 */
function GanttPatternFill({ patternId }: { patternId: string }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute start-0 top-1/2 h-10 w-full -translate-y-1/2"
    >
      <rect fill={`url(#${patternId})`} height="100%" width="100%" />
    </svg>
  );
}

type GanttSwatchProps = {
  kind: GanttKindConfig;
  className?: string;
};

/** A kind's real fill (gradient, pattern, stroke) as a small swatch. */
function GanttSwatch({ kind, className }: GanttSwatchProps) {
  const id = `gantt-swatch-${React.useId().replace(/:/g, "")}`;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-block h-2.5 w-4 shrink-0 overflow-hidden rounded-[3px] rtl:-scale-x-100",
        className,
      )}
      data-slot="gantt-chart-swatch"
      style={ganttFillStyle(kind)}
    >
      {kind.pattern ? (
        <svg aria-hidden="true" className="absolute inset-0 size-full">
          <GanttPatternDef id={id} kind={kind} />
          <rect fill={`url(#${id})`} height="100%" width="100%" />
        </svg>
      ) : null}
    </span>
  );
}

type GanttLegendItem = {
  /** The segment kind key. */
  kind: string;
  label: string;
  /** Always 0: a Gantt legend lists kinds, not values. */
  value: number;
  color: string;
};

/**
 * The items for a `ChartLegend` from a Gantt config (`default` is left out). Pair it with
 * `GanttLegendMarker` to show the real fills.
 */
function ganttLegendItems(config: GanttConfig): GanttLegendItem[] {
  return Object.entries(config)
    .filter(([kind]) => kind !== "default")
    .map(([kind, look]) => ({
      kind,
      label: look.label ?? kind,
      value: 0,
      color: ganttKindColor(look),
    }));
}

/** A `ChartLegend` marker that draws the kind's actual fill. */
function GanttLegendMarker({ config, className }: { config: GanttConfig; className?: string }) {
  const { item } = useChartLegendItem();
  const kind = (item as Partial<GanttLegendItem>).kind;
  return <GanttSwatch className={className} kind={ganttKind(config, kind)} />;
}

export {
  GANTT_DEFAULT_COLOR,
  GanttLegendMarker,
  GanttPatternDef,
  GanttPatternFill,
  GanttSwatch,
  ganttFillStyle,
  ganttKind,
  ganttKindColor,
  ganttLegendItems,
};
export type { GanttConfig, GanttGradient, GanttKindConfig, GanttLegendItem, GanttSwatchProps };
