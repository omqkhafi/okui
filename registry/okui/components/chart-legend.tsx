// SPDX-License-Identifier: Apache-2.0
"use client";

import { Progress, ProgressIndicator, ProgressTrack } from "@ui-sdk/react/progress";
import * as React from "react";

import { useLocale } from "@/hooks/okui/use-messages";
import { CHART_TICK, createFormatters } from "@/lib/okui/chart-core";
import { cn } from "@/lib/utils";

// What a legend reads: the chart's text colors, each falling back to the theme's own, and the steps of
// the fill scale for the item under the pointer and the track of a bar.
const TOKEN = {
  foreground: "text-(color:--chart-foreground,var(--foreground))",
  mutedForeground: "text-(color:--chart-foreground-muted,var(--muted-foreground))",
  muted: "bg-(--ok-fill-1)",
  track: "bg-(--ok-fill-2)",
} as const;

type ChartLegendItemData = {
  /** The display label. */
  label: string;
  /** The current value. */
  value: number;
  /** The maximum value, for the progress bar and the percentage. */
  maxValue?: number;
  /** The color of the item: any CSS color. */
  color: string;
};

type ChartLegendContextValue = {
  /** All legend items. */
  items: ChartLegendItemData[];
  /** The index of the item under the pointer. */
  hoveredIndex: number | null;
  /** Sets the hovered index. */
  setHoveredIndex: (index: number | null) => void;
  /** The language of the numbers: a BCP 47 tag. */
  locale: string;
};

type ChartLegendItemContextValue = {
  /** The current item. */
  item: ChartLegendItemData;
  /** The index of this item. */
  index: number;
  /** True while this item is hovered. */
  isHovered: boolean;
  /** True while another item is hovered. */
  isFaded: boolean;
  /** `value / maxValue * 100`, or 0 without a `maxValue`. */
  percentage: number;
};

const ChartLegendContext = React.createContext<ChartLegendContextValue | null>(null);
const ChartLegendItemContext = React.createContext<ChartLegendItemContextValue | null>(null);

function useChartLegend(): ChartLegendContextValue {
  const context = React.useContext(ChartLegendContext);
  if (!context) {
    throw new Error("useChartLegend must be used within a <ChartLegend> component.");
  }
  return context;
}

function useChartLegendItem(): ChartLegendItemContextValue {
  const context = React.useContext(ChartLegendItemContext);
  if (!context) {
    throw new Error("useChartLegendItem must be used within a <ChartLegendItem> component.");
  }
  return context;
}

type ChartLegendProps = {
  /** The legend items. */
  items: ChartLegendItemData[];
  /** Controlled hover state. */
  hoveredIndex?: number | null;
  /** Called when the hovered item changes. */
  onHoverChange?: (index: number | null) => void;
  /** A title shown above the legend. */
  title?: string;
  /** A class name for the title. */
  titleClassName?: string;
  /** A class name for the container. */
  className?: string;
  /** The language of the numbers. The page's by default. */
  locale?: string;
  /** A single `ChartLegendItem`, which is drawn once for each item. */
  children: React.ReactElement;
};

/**
 * A legend as a list of the items of a chart: a marker, a label, a value and a progress bar, which you
 * compose in one `ChartLegendItem` that is drawn for every item. Pair it with a chart through
 * `hoveredIndex` and `onHoverChange` so pointing at an item lights its slice and the other way round.
 */
function ChartLegend({
  items,
  hoveredIndex: controlledHoveredIndex,
  onHoverChange,
  title,
  titleClassName = "text-sm font-semibold",
  className = "",
  locale: localeProp,
  children,
}: ChartLegendProps) {
  const language = useLocale();
  const locale = localeProp ?? language;
  const titleId = React.useId();
  const [internalHoveredIndex, setInternalHoveredIndex] = React.useState<number | null>(null);

  // Controlled or uncontrolled hover state
  const isControlled = controlledHoveredIndex !== undefined;
  const hoveredIndex = isControlled ? controlledHoveredIndex : internalHoveredIndex;
  const setHoveredIndex = (index: number | null) => {
    if (!isControlled) setInternalHoveredIndex(index);
    onHoverChange?.(index);
  };

  const contextValue = {
    items,
    hoveredIndex,
    setHoveredIndex,
    locale,
  };

  return (
    <ChartLegendContext.Provider value={contextValue}>
      <div
        className={cn("legend-container flex flex-col gap-2", className)}
        data-chart-legend=""
        data-slot="chart-legend"
        role="group"
        aria-labelledby={title ? titleId : undefined}
      >
        {title && (
          <p id={titleId} className={cn("mb-1", TOKEN.foreground, titleClassName)}>
            {title}
          </p>
        )}
        {items.map((item, index) => {
          const isHovered = hoveredIndex === index;
          const isFaded = hoveredIndex !== null && hoveredIndex !== index;
          const percentage = item.maxValue ? (item.value / item.maxValue) * 100 : 0;

          const itemContext = {
            item,
            index,
            isHovered,
            isFaded,
            percentage,
          };

          // Clone the child element for each item
          if (React.isValidElement(children)) {
            return (
              <ChartLegendItemContext.Provider key={item.label} value={itemContext}>
                {React.cloneElement(children)}
              </ChartLegendItemContext.Provider>
            );
          }

          return null;
        })}
      </div>
    </ChartLegendContext.Provider>
  );
}

ChartLegend.displayName = "ChartLegend";

type ChartLegendItemProps = {
  /** A class name for the container. */
  className?: string;
  /** `ChartLegendMarker`, `ChartLegendLabel`, `ChartLegendValue` and `ChartLegendProgress`. */
  children: React.ReactNode;
};

/** One item of a legend. It lights while it is hovered, and tells the legend which item is. */
function ChartLegendItem({ className = "", children }: ChartLegendItemProps) {
  const { setHoveredIndex } = useChartLegend();
  const { index, isHovered } = useChartLegendItem();

  return (
    <div
      className={cn(
        "cursor-pointer rounded-(--ok-radius-surface) px-2 py-1.5 transition-[background-color,opacity] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
        isHovered && TOKEN.muted,
        className,
      )}
      data-hovered={isHovered ? "" : undefined}
      data-slot="chart-legend-item"
      onMouseEnter={() => setHoveredIndex(index)}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      {children}
    </div>
  );
}

ChartLegendItem.displayName = "ChartLegendItem";

type ChartLegendMarkerProps = {
  /** The size class of the marker. `h-2.5 w-2.5` by default. */
  className?: string;
};

/** The dot in the color of the item. */
function ChartLegendMarker({ className = "h-2.5 w-2.5" }: ChartLegendMarkerProps) {
  const { item } = useChartLegendItem();

  // The background color must stay an inline style: the color of an item is data.
  return (
    <div
      aria-hidden="true"
      className={cn("shrink-0 rounded-full", className)}
      style={{ backgroundColor: item.color }}
    />
  );
}

ChartLegendMarker.displayName = "ChartLegendMarker";

type ChartLegendLabelProps = {
  /** A class name for the label. The 2xs step (11px) in medium weight by default. */
  className?: string;
};

/** The label of the item. */
function ChartLegendLabel({ className = `${CHART_TICK} font-medium` }: ChartLegendLabelProps) {
  const { item } = useChartLegendItem();

  return <span className={cn(TOKEN.foreground, className)}>{item.label}</span>;
}

ChartLegendLabel.displayName = "ChartLegendLabel";

type ChartLegendValueProps = {
  /** A class name for the value. `text-sm tabular-nums` by default. */
  className?: string;
  /** Show the percentage next to the value. False by default. */
  showPercentage?: boolean;
  /** A class name for the percentage. `text-xs tabular-nums` by default. */
  percentageClassName?: string;
  /** How the value is written. A number in the language of the page by default. */
  formatValue?: (value: number) => string;
  /** How the percentage is written. A whole percent by default. */
  formatPercentage?: (percentage: number) => string;
};

/** The value of the item, with its percentage of `maxValue` if you ask for it. */
function ChartLegendValue({
  className = "text-sm tabular-nums",
  showPercentage = false,
  percentageClassName = "text-xs tabular-nums",
  formatValue: formatValueProp,
  formatPercentage: formatPercentageProp,
}: ChartLegendValueProps) {
  const { locale } = useChartLegend();
  const { item, percentage } = useChartLegendItem();
  const formatters = React.useMemo(() => createFormatters(locale), [locale]);
  const formatValue = formatValueProp ?? formatters.number;
  const formatPercentage = formatPercentageProp ?? ((p: number) => formatters.percent(p / 100));

  return (
    <span className={cn("flex items-center gap-2", TOKEN.mutedForeground, className)}>
      <span>{formatValue(item.value)}</span>
      {showPercentage && item.maxValue && (
        <span className={percentageClassName}>{formatPercentage(percentage)}</span>
      )}
    </span>
  );
}

ChartLegendValue.displayName = "ChartLegendValue";

type ChartLegendProgressProps = {
  /** A class name for the track. */
  trackClassName?: string;
  /** A class name for the indicator. */
  indicatorClassName?: string;
  /** The height of the track. `h-1.5` by default. */
  height?: string;
};

/** A bar that fills to the value of the item out of its `maxValue`. It draws nothing without one. */
function ChartLegendProgress({
  trackClassName = "",
  indicatorClassName = "",
  height = "h-1.5",
}: ChartLegendProgressProps) {
  const { item } = useChartLegendItem();

  if (!item.maxValue) {
    return null;
  }

  // The background color must stay an inline style: the color of an item is data.
  return (
    <Progress max={item.maxValue} value={item.value} aria-label={item.label}>
      <ProgressTrack
        className={cn(
          "block w-full overflow-hidden rounded-full",
          TOKEN.track,
          height,
          trackClassName,
        )}
      >
        <ProgressIndicator
          className={cn(
            "block h-full rounded-full transition-all duration-(--ok-dur-slower) motion-reduce:transition-none",
            indicatorClassName,
          )}
          style={{ backgroundColor: item.color }}
        />
      </ProgressTrack>
    </Progress>
  );
}

ChartLegendProgress.displayName = "ChartLegendProgress";

export {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendProgress,
  ChartLegendValue,
  useChartLegend,
  useChartLegendItem,
};
export type {
  ChartLegendContextValue,
  ChartLegendItemContextValue,
  ChartLegendItemData,
  ChartLegendItemProps,
  ChartLegendLabelProps,
  ChartLegendMarkerProps,
  ChartLegendProgressProps,
  ChartLegendProps,
  ChartLegendValueProps,
};
