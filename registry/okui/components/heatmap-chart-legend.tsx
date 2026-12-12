// SPDX-License-Identifier: Apache-2.0
"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { renderPatternPreset } from "@/components/okui/chart-patterns";
import {
  HeatmapMarkPattern,
  useHeatmapInteractionOptional,
} from "@/components/okui/heatmap-chart-context";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  buildHeatmapColorScale,
  buildHeatmapLegendGradient,
  HEATMAP_DEFAULT_LEVEL_COLORS,
  type HeatmapLevelStyle,
  type HeatmapLevelStyles,
  heatmapLevelPatternRenderOptions,
  isHeatmapHoverEffectEnabled,
  isHeatmapLevelPattern,
  levelStylesFromColors,
  resolveHeatmapHoverStyle,
} from "@/lib/okui/heatmap-chart-core";
import { cn } from "@/lib/utils";

// The Less to More key of a Heatmap chart. Inside a `HeatmapInteractionProvider`, pointing at a level
// dims the other days, and pointing at a day dims the other levels.

const HEATMAP_LEGEND_LEVELS = [0, 1, 2, 3, 4] as const;
const HEATMAP_INACTIVE_OPACITY = 0.3;
const HEATMAP_INACTIVE_TRANSITION = { duration: 0.22, ease: [0.4, 0, 0.2, 1] as const };

const defaultColorScale = buildHeatmapColorScale(HEATMAP_DEFAULT_LEVEL_COLORS);

function HeatmapLegendSwatch({
  level,
  levels = 5,
  style,
  empty = style.color,
  cellSize,
  cornerRadius,
}: {
  level: number;
  /** How many levels the key has. */
  levels?: number;
  style: HeatmapLevelStyle;
  /** The color of the empty level, which a dither is drawn over. */
  empty?: string;
  cellSize: number;
  cornerRadius: number | string;
}) {
  const id = `${React.useId()}-swatch-${level}`;
  const shell = { width: cellSize, height: cellSize, borderRadius: cornerRadius };
  const marked = style.mark !== undefined && style.mark !== "none";

  if (marked || (isHeatmapLevelPattern(style) && style.pattern)) {
    const pattern = marked ? (
      <HeatmapMarkPattern empty={empty} id={id} level={level} levels={levels} style={style} />
    ) : (
      renderPatternPreset(style.pattern!, id, heatmapLevelPatternRenderOptions(style))
    );
    return (
      <span
        aria-hidden="true"
        className="block shrink-0 overflow-hidden"
        style={{ ...shell, opacity: style.patternOpacity ?? 1 }}
      >
        <svg aria-hidden="true" className="block size-full" viewBox={`0 0 ${cellSize} ${cellSize}`}>
          {pattern ? <defs>{pattern}</defs> : null}
          <rect fill={pattern ? `url(#${id})` : style.color} height={cellSize} width={cellSize} />
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="block shrink-0"
      style={{
        ...shell,
        backgroundColor: style.color,
        border: level === 0 ? `1px solid ${style.color}` : undefined,
        boxSizing: "border-box",
      }}
    />
  );
}

type SharedProps = {
  levelStyles: HeatmapLevelStyles;
  cellSize: number;
  gap: number;
  cornerRadius: number | string;
  highlightedLevel: number | null;
  isDimming: boolean;
  inactiveOpacity: number;
  inactiveScale: number;
  activeScale: number;
  isInteractive: boolean;
  onEnter: (level: number) => void;
  onLeave: () => void;
};

/** One continuous bar from the lowest level to the highest, with a band over each level. */
function HeatmapLegendGradient({
  levelStyles,
  cellSize,
  gap,
  cornerRadius,
  gradientSpan,
  highlightedLevel,
  isDimming,
  inactiveOpacity,
  inactiveScale,
  activeScale,
  isInteractive,
  onEnter,
  onLeave,
}: SharedProps & { gradientSpan: number }) {
  const barWidth = gradientSpan * cellSize + (gradientSpan - 1) * gap;
  const segmentWidth = barWidth / levelStyles.length;
  const radius =
    typeof cornerRadius === "number" ? Math.min(cornerRadius, cellSize / 2) : cornerRadius;

  return (
    <div
      className="relative shrink-0"
      data-slot="heatmap-chart-legend-gradient"
      style={{ width: barWidth, height: cellSize }}
    >
      <m.div
        animate={{
          opacity: isDimming && highlightedLevel === null ? inactiveOpacity : 1,
          scale: 1,
        }}
        aria-hidden="true"
        className="absolute inset-0 rtl:-scale-x-100"
        initial={{ opacity: 1, scale: 1 }}
        style={{ borderRadius: radius, background: buildHeatmapLegendGradient(levelStyles) }}
        transition={HEATMAP_INACTIVE_TRANSITION}
      />
      {levelStyles.map((_, level) => {
        const isHighlighted = highlightedLevel === level;
        const hover = resolveHeatmapHoverStyle(isHighlighted, isDimming && !isHighlighted, {
          inactiveOpacity,
          inactiveScale,
          activeScale,
        });
        return (
          <m.span
            animate={{ opacity: hover.opacity, scale: hover.scale }}
            aria-hidden="true"
            className="absolute top-0 block"
            data-level={level}
            initial={{ opacity: 1, scale: 1 }}
            key={level}
            onPointerEnter={() => onEnter(level)}
            onPointerLeave={onLeave}
            style={{
              insetInlineStart: level * segmentWidth,
              width: segmentWidth,
              height: cellSize,
              cursor: isInteractive ? "pointer" : undefined,
              transformOrigin: "center center",
            }}
            transition={HEATMAP_INACTIVE_TRANSITION}
          />
        );
      })}
    </div>
  );
}

type HeatmapLegendProps = {
  /** The words before the swatches. "Less" in the language of the page by default. */
  lessLabel?: React.ReactNode;
  /** The words after the swatches. "More" in the language of the page by default. */
  moreLabel?: React.ReactNode;
  /** The size of a swatch in pixels. 11 by default. */
  cellSize?: number;
  /** The space between swatches. 2 by default. */
  gap?: number;
  /** The radius of a swatch's corners: pixels, or a CSS length. 2 by default. */
  cornerRadius?: number | string;
  /** Where it sits in its row. `end` by default. */
  align?: "start" | "center" | "end";
  /** Separate swatches, or one gradient bar. */
  variant?: "swatches" | "gradient";
  /** The width of the gradient bar in swatches. 5 by default. */
  gradientSpan?: number;
  /** The size of the words in pixels. */
  fontSize?: number;
  /** A class for the words. */
  labelClassName?: string;
  /** The levels' colors and patterns, the same as the chart's. */
  levelStyles?: HeatmapLevelStyles;
  /** Your own color for a count, without `levelStyles`. */
  colorScale?: (count: number | null | undefined) => string;
  /** The opacity of the other levels while one is pointed at. 0.3 by default. */
  inactiveOpacity?: number;
  /** The size of the other levels. 1 by default. */
  inactiveScale?: number;
  /** The size of the level pointed at. 1 by default. */
  activeScale?: number;
  /** Dims with the chart. On by default inside a `HeatmapInteractionProvider`. */
  interactive?: boolean;
  className?: string;
};

const HeatmapLegend = React.memo(function HeatmapLegend({
  lessLabel,
  moreLabel,
  cellSize = 11,
  gap = 2,
  cornerRadius = 2,
  align = "end",
  variant = "swatches",
  gradientSpan = 5,
  fontSize,
  labelClassName,
  levelStyles: levelStylesProp,
  colorScale = defaultColorScale,
  inactiveOpacity = HEATMAP_INACTIVE_OPACITY,
  inactiveScale = 1,
  activeScale = 1,
  interactive,
  className,
}: HeatmapLegendProps) {
  const messages = useMessages();
  const interaction = useHeatmapInteractionOptional();
  const isInteractive = interactive ?? interaction != null;
  const levelStyles =
    levelStylesProp ??
    levelStylesFromColors(HEATMAP_LEGEND_LEVELS.map((level) => colorScale(level)));

  const hovered = interaction?.hoveredLegendLevel ?? null;
  const tooltipData = interaction?.tooltipData ?? null;
  const highlightedLevel = hovered ?? tooltipData?.level ?? null;
  const hoverParams = { inactiveOpacity, inactiveScale, activeScale };
  const isDimming =
    isInteractive && highlightedLevel !== null && isHeatmapHoverEffectEnabled(hoverParams);

  const enter = (level: number) => {
    if (!isInteractive || !interaction) return;
    interaction.setHoveredLegendLevel(level);
    interaction.setHoveredCell(null);
    interaction.setTooltipData(null);
  };
  const leave = () => {
    if (isInteractive) interaction?.setHoveredLegendLevel(null);
  };

  const shared = {
    levelStyles,
    cellSize,
    gap,
    cornerRadius,
    highlightedLevel,
    isDimming,
    inactiveOpacity,
    inactiveScale,
    activeScale,
    isInteractive,
    onEnter: enter,
    onLeave: leave,
  };

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div
          className={cn(
            "ok-text flex w-full items-center gap-1.5 text-xs text-(color:--chart-label,var(--muted-foreground))",
            align === "start" && "justify-start",
            align === "center" && "justify-center",
            align === "end" && "justify-end",
            className,
          )}
          data-slot="heatmap-chart-legend"
          style={fontSize == null ? undefined : { fontSize }}
        >
          <span className={labelClassName}>{lessLabel ?? messages.heatmapLess}</span>
          {variant === "gradient" ? (
            <HeatmapLegendGradient {...shared} gradientSpan={gradientSpan} />
          ) : (
            <div className="flex items-center" style={{ gap }}>
              {levelStyles.map((style, level) => {
                const isHighlighted = highlightedLevel === level;
                const hover = resolveHeatmapHoverStyle(
                  isHighlighted,
                  isDimming && !isHighlighted,
                  hoverParams,
                );
                return (
                  <m.span
                    animate={{ opacity: hover.opacity, scale: hover.scale }}
                    aria-hidden="true"
                    className="block shrink-0 leading-none"
                    data-level={level}
                    initial={{ opacity: 1, scale: 1 }}
                    key={level}
                    onPointerEnter={() => enter(level)}
                    onPointerLeave={leave}
                    style={{ cursor: isInteractive ? "pointer" : undefined }}
                    transition={HEATMAP_INACTIVE_TRANSITION}
                  >
                    <HeatmapLegendSwatch
                      cellSize={cellSize}
                      cornerRadius={cornerRadius}
                      empty={levelStyles[0]!.color}
                      level={level}
                      levels={levelStyles.length}
                      style={style}
                    />
                  </m.span>
                );
              })}
            </div>
          )}
          <span className={labelClassName}>{moreLabel ?? messages.heatmapMore}</span>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
});

HeatmapLegend.displayName = "HeatmapLegend";

export { HEATMAP_LEGEND_LEVELS, HeatmapLegend, HeatmapLegendGradient, HeatmapLegendSwatch };
export type { HeatmapLegendProps };
