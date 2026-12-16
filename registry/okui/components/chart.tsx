// SPDX-License-Identifier: Apache-2.0
"use client";

import { Toggle as TogglePrimitive } from "@ui-sdk/react/toggle";
import * as React from "react";
import { createPortal } from "react-dom";

import { CHART_GLASS_CLASS, ChartGlass } from "@/components/okui/chart-glass";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import {
  LOAD_STEPS,
  useArmed,
  useLoadPhase,
  usePrefersReducedMotion,
  SPRING_HIGHLIGHT,
  useSpringNumber,
  useTickPresence,
  useTween,
  PILL_SWELL,
  trailingSpring,
} from "@/lib/okui/chart-motion";
import type { ChartSpring, LoadPhase } from "@/lib/okui/chart-motion";
import {
  CHART_CHIP,
  CHART_CHIP_BOX,
  CHART_FLOAT,
  CHART_FLOAT_TEXT,
  CHART_FLOAT_VALUE,
  CHART_TICK,
  DEFAULT_Y_AXIS_ID,
  blendColumns,
  blendDomains,
  createFormatters,
  createYScale,
  dataTickIndexes,
  detectXKind,
  extentOf,
  inlineOffset,
  keyMove,
  linePath,
  moveIndex,
  nearestIndex,
  niceDomain,
  readNumber,
  readX,
  resolveColor,
  resolveMargin,
  seriesDash,
  seriesMarker,
  stackSeries,
  tickCount,
  xNumber,
  xPositions,
  yTicks,
  type BandScale,
  type ChartPalette,
  type ContinuousScale,
  type Datum,
  type Direction,
  type DirProp,
  type Extent,
  type Formatters,
  type Margin,
  type MarkerShape,
  type StackMode,
  type XKind,
  type XValue,
  type YDomain,
} from "@/lib/okui/chart-core";
import { controlSize } from "@/lib/okui/control";
import { DURATION_MS, EASE_OUT } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

// The shared shell of the charts. `Chart` measures itself, reads the direction, turns the data and
// the series that register themselves into scales, and keeps the one tab stop, the pointer and
// keyboard model, the hidden data table and the live region. The parts a chart is built from
// (`Grid`, `XAxis`, `YAxis`, `ChartTooltip`, `Legend`) and the series that draw (a line, an area,
// bars) are children of it and read what they need from `useChart`.

// --- Series ----------------------------------------------------------------------------------------

type SeriesKind = "line" | "area" | "bar";

/** What a series tells the chart about itself when it mounts. */
type SeriesInput = {
  /** The key of the value in each row. */
  dataKey: string;
  /** The name in the legend, the tooltip and the table. The key by default. */
  label?: string;
  /** Any CSS color, or `chart-1` to `chart-5`. By default the series' place in the chart's `palette`. */
  color?: string;
  kind: SeriesKind;
  /** The y axis it is drawn on: `start` (the default), `end`, or any id a `YAxis` has. */
  yAxisId?: string;
  /** Series with the same id on the same axis are piled on each other. */
  stackId?: string;
};

/** A registered series, as the chart resolved it. */
type ChartSeries = {
  dataKey: string;
  label: string;
  color: string;
  kind: SeriesKind;
  yAxisId: string;
  stackId?: string;
  /** Its place among the series, which gives it its default color, marker and dash. */
  index: number;
  marker: MarkerShape;
  dash: string | undefined;
};

/** What a series is drawn from: the top edge in each row, and the bottom edge it sits on. */
type Plotted = { top: Array<number | null>; base: number[] };

// --- State that moves with the pointer -------------------------------------------------------------

type ActivePoint = { index: number; source: "pointer" | "keyboard" };
type ChartSelection = { anchor: number; from: number; to: number; dragging: boolean };
type ChartState = {
  active: ActivePoint | null;
  selection: ChartSelection | null;
  /** The series a legend item or the pointer is on, so the others can step back. */
  focusKey: string | null;
  /** Where the pointer is, in pixels from the physical left and top of the plot. */
  pointer: { x: number; y: number } | null;
  /** The value pill a crosshair draws on a y axis, so the labels under it step aside. */
  valuePill: { yAxisId: string; y: number } | null;
};

function createStore() {
  let state: ChartState = {
    active: null,
    selection: null,
    focusKey: null,
    pointer: null,
    valuePill: null,
  };
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(patch: Partial<ChartState>) {
      const next = { ...state, ...patch };
      const same =
        next.active?.index === state.active?.index &&
        next.active?.source === state.active?.source &&
        next.selection === state.selection &&
        next.focusKey === state.focusKey &&
        next.pointer?.x === state.pointer?.x &&
        next.pointer?.y === state.pointer?.y &&
        next.valuePill?.y === state.valuePill?.y &&
        next.valuePill?.yAxisId === state.valuePill?.yAxisId;
      if (same) return;
      state = next;
      for (const listener of listeners) listener();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

type Store = ReturnType<typeof createStore>;

// --- Context ---------------------------------------------------------------------------------------

type ChartSlot = "grid" | "series" | "overlay" | "html" | "legend-top" | "legend-bottom";
type InsetSide = "top" | "end" | "bottom" | "start";

/** One row of a point: a series and its value there. */
type ChartPointRow = {
  key: string;
  label: string;
  color: string;
  kind: SeriesKind;
  marker: MarkerShape;
  dash: string | undefined;
  /** The value of the row as given, `null` when it has none. */
  value: number | null;
  /** The value written for a reader. */
  text: string;
  /** Where the top of the series is, in pixels from the top of the plot, or `null`. */
  y: number | null;
  /** For a range between two keys: where each of its edges is, in pixels from the top of the plot. */
  edges?: Array<{ dataKey: string; y: number }>;
};

/** A range between two keys of each row, listed in the tooltip as one value. */
type ChartRange = {
  lowerKey: string;
  upperKey: string;
  label: string;
  color: string;
  yAxisId: string;
};

/** A range of values on a y axis whose labels are drawn in `color`. An open end runs to the edge of the axis. */
type ChartAxisTint = { yAxisId: string; low?: number; high?: number; color: string };

/** A note pinned to a row: a marker or a callout. It shows in the tooltip, is read out with the point, and Enter runs it. */
type ChartNote = {
  title: string;
  description?: string;
  /** Something drawn before the title in the tooltip: an icon or an emoji. */
  icon?: React.ReactNode;
  /** Drawn in place of the title and the description in the tooltip. The title is still read out. */
  content?: React.ReactNode;
  /** Run when Enter is pressed on the point it is pinned to, or the note's own marker is pressed. */
  onActivate?: () => void;
};

/** The row of the data that is active, with what to show for it. */
type ChartPoint = {
  index: number;
  datum: Datum;
  xValue: XValue;
  /** The x value written in full. */
  label: string;
  /** The notes pinned to this row. */
  notes: ChartNote[];
  /** Its center, in pixels from the physical left edge of the plot. */
  x: number;
  rows: ChartPointRow[];
};

type ChartContextValue = {
  data: Datum[];
  xKey: string;
  xKind: XKind;
  xValues: XValue[];
  /** The x position of each row, in pixels from the physical left edge of the plot. */
  positions: number[];
  xScale: ContinuousScale | null;
  band: BandScale | null;
  bandwidth: number;
  /** One scale for each y axis id in use. */
  yScales: Record<string, ReturnType<typeof createYScale>>;
  /** The y range each scale shows now: it moves toward `yTargets` when the data changes. */
  yDomains: Record<string, YDomain>;
  /** The y range the data asks for, which the axes take their ticks from. */
  yTargets: Record<string, YDomain>;
  /** True when a marker or callout is pinned to a row, so a tooltip leaves room for it. */
  noted: boolean;
  /** The visible series, in the order they were mounted. */
  series: ChartSeries[];
  /** Every series, the hidden ones too, for the legend. */
  allSeries: ChartSeries[];
  hiddenKeys: ReadonlySet<string>;
  toggleSeries: (dataKey: string, visible?: boolean) => void;
  /** The raw values of each series, by key. */
  columns: Record<string, Array<number | null>>;
  /** What each visible series is drawn from, with stacks worked out. */
  plotted: Record<string, Plotted>;
  stackMode: StackMode;
  width: number;
  height: number;
  innerWidth: number;
  innerHeight: number;
  /** The spacing round the plot, in logical sides, with the room the axes took. */
  margin: Margin;
  /** Where the plot starts from the physical left and top of the chart. */
  box: { x: number; y: number };
  dir: Direction;
  rtl: boolean;
  tag: string;
  /** The palette the default series colors come from. */
  palette: ChartPalette;
  /** Your own series colors, if the chart was given any. */
  colors: string[] | undefined;
  formatters: Formatters;
  /** An x value written for an axis (`tick`) or in full (`label`). */
  formatX: (value: XValue, mode: "tick" | "label") => string;
  /** A value written for a reader. */
  formatValue: (value: number, dataKey?: string) => string;
  /** The span of a continuous x axis in milliseconds or units, for choosing how short a date reads. */
  xSpan: number;
  status: "loading" | "ready";
  loading: boolean;
  /** Where the chart is on the way from loading to ready: the placeholder flows out, the scale settles, the series is revealed. */
  phase: LoadPhase;
  /** True once the data has rows and is not loading. */
  ready: boolean;
  /** True when the series should draw in at once, with no entrance. */
  animate: boolean;
  /** True after the entrance has been given leave to run. */
  revealed: boolean;
  slots: Partial<Record<ChartSlot, Element | null>>;
  /** Physical x in the plot to an offset along the inline axis of the chart, which `inset-inline-start` takes. */
  inline: (x: number) => number;
  pointAt: (index: number) => ChartPoint | null;
  registerSeries: (id: string, input: SeriesInput) => () => void;
  /** Asks for a y axis to reach a range, for a band or a reference line that is not a series. */
  registerExtent: (id: string, yAxisId: string, extent: Extent | null) => void;
  registerInset: (id: string, side: InsetSide, size: number) => () => void;
  /** Tells the chart a tooltip draws a date pill, so the labels of the x axis step aside for it. Returns how to undo it. */
  registerPill: () => () => void;
  /** Whether a tooltip draws a date pill. */
  pill: boolean;
  /** Colors the y axis labels that fall in a range of values, for a reference area. `null` takes it away. */
  registerTint: (id: string, tint: ChartAxisTint | null) => void;
  /** The tints of the y axis labels. */
  tints: ChartAxisTint[];
  /** Lists a range between two keys in the tooltip, with a dot on each edge. `null` takes it away. */
  registerRange: (id: string, range: ChartRange | null) => void;
  /** Pins notes to rows, each with its row index. Pass `null` to take them away. */
  registerNotes: (id: string, notes: Array<{ index: number; note: ChartNote }> | null) => void;
  store: Store;
};

const ChartContext = React.createContext<ChartContextValue | null>(null);

/** Everything a part of a chart needs: data, scales, size, direction, series and slots. It does not change when the pointer moves. */
function useChart(): ChartContextValue {
  const context = React.useContext(ChartContext);
  if (!context) throw new Error("useChart must be used inside a chart.");
  return context;
}

function useChartState<T>(select: (state: ChartState) => T): T {
  const { store } = useChart();
  const read = () => select(store.get());
  return React.useSyncExternalStore(store.subscribe, read, read);
}

/** The active point, or `null`. It changes with the pointer and the keyboard, so only read it where it is drawn. */
function useChartActive(): ActivePoint | null {
  return useChartState((state) => state.active);
}

/** The range dragged or moved out with Shift and the arrows, or `null`. */
function useChartSelection(): ChartSelection | null {
  return useChartState((state) => state.selection);
}

/** The series the legend or pointer is on, so others can step back. */
function useChartFocusKey(): string | null {
  return useChartState((state) => state.focusKey);
}

/** Where the pointer is over the plot, or `null`. It changes with every move, so only read it where it is drawn. */
function useChartPointer(): { x: number; y: number } | null {
  return useChartState((state) => state.pointer);
}

/** The point the pointer or keyboard is on, with its rows. */
function useActivePoint(): ChartPoint | null {
  const { pointAt } = useChart();
  const active = useChartActive();
  return active ? pointAt(active.index) : null;
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/**
 * Registers a series with the chart. The chart then draws its axes from it, lists it in the legend
 * and the data table, and stacks it. Call it with plain values: it registers again only when one changes.
 */
function useSeries(input: SeriesInput): ChartSeries | null {
  const { registerSeries, allSeries } = useChart();
  const id = React.useId();
  const { dataKey, label, color, kind, yAxisId, stackId } = input;
  useIsoLayoutEffect(
    () => registerSeries(id, { dataKey, label, color, kind, yAxisId, stackId }),
    [registerSeries, id, dataKey, label, color, kind, yAxisId, stackId],
  );
  return allSeries.find((entry) => entry.dataKey === dataKey && entry.kind === kind) ?? null;
}

/** Asks the chart to reach `[low, high]` on a y axis, for a shape that is not a series. Pass `null` to withdraw. */
function useChartExtent(extent: Extent | null, yAxisId: string = DEFAULT_Y_AXIS_ID) {
  const { registerExtent } = useChart();
  const id = React.useId();
  const low = extent?.low;
  const high = extent?.high;
  useIsoLayoutEffect(() => {
    registerExtent(id, yAxisId, low === undefined || high === undefined ? null : { low, high });
    return () => registerExtent(id, yAxisId, null);
  }, [registerExtent, id, yAxisId, low, high]);
}

/** Puts something into a layer of the chart: the svg layers (`grid`, `series`, `overlay`), the `html` layer, or a legend slot. */
function ChartPortal({ slot, children }: { slot: ChartSlot; children: React.ReactNode }) {
  const { slots } = useChart();
  const target = slots[slot];
  return target ? createPortal(children, target) : null;
}

// --- What is drawn, and how it moves between two sets of data ---------------------------------------

// Series that share a stack id on an axis are piled in the order they mounted.
function buildPlotted(
  series: ChartSeries[],
  columns: Record<string, Array<number | null>>,
  stackMode: StackMode,
): Record<string, Plotted> {
  const result: Record<string, Plotted> = {};
  const stacks = new Map<string, ChartSeries[]>();
  for (const entry of series) {
    if (entry.stackId === undefined) {
      const values = columns[entry.dataKey] ?? [];
      result[entry.dataKey] = { top: values, base: values.map(() => 0) };
    } else {
      const group = `${entry.yAxisId}\u0000${entry.stackId}`;
      stacks.set(group, [...(stacks.get(group) ?? []), entry]);
    }
  }
  for (const members of stacks.values()) {
    const keys = members.map((member) => member.dataKey);
    const stacked = stackSeries(columns, keys, stackMode);
    for (const key of keys) {
      result[key] = { top: stacked[key]!.upper, base: stacked[key]!.lower };
    }
  }
  return result;
}

// --- Chart -----------------------------------------------------------------------------------------

type ChartProps = {
  data: Datum[];
  /** The key of the x value in each row: a `Date`, a number, or text for categories. It is `date` by default. */
  xKey?: string;
  /** Forces the kind of x axis. By default it follows the first row: a `Date` is time, a number is linear, text is a band. */
  xType?: XKind;
  /** The visible range of a continuous x axis, as for a zoomed view. */
  xDomain?: [Date | number, Date | number];
  /** Fixes the range of a y axis, by axis id (`start`, `end`) or for the first axis as a pair. Either end may be left out to follow the data. */
  yDomain?:
    | [number | undefined, number | undefined]
    | Record<string, [number | undefined, number | undefined]>;
  /** Starts the y axis at zero when every value is above it. On by default. */
  zeroBased?: boolean;
  /** How series with a `stackId` pile up: added together, or each row scaled to a whole. */
  stackMode?: StackMode;
  /** The share of a category's slot left empty, for a band axis. */
  bandPadding?: number;
  /**
   * Puts the chart on a raised surface like a Card: its fill, `shadow-md`, corner radius and a little padding
   * round the plot, axes and legend. Off by default, so the chart is
   * transparent and takes the width its parent gives it, which suits a card of your own.
   */
  surface?: boolean;
  /** Space round the plot, in logical sides. The axes add the room their labels take. */
  margin?: Partial<Margin>;
  /** Width over height of the plot when no `height` is given. It is 2 by default. */
  aspectRatio?: number;
  /** A fixed height in pixels. */
  height?: number;
  /** `auto` reads the direction of the page. */
  dir?: DirProp;
  /** `loading` shows a pulsing placeholder in place of the data. Going back to `ready` plays the entrance again. */
  status?: "loading" | "ready";
  /** How the placeholder moves while loading: a `pulse` of the line, or a diagonal `sweep` of light across it. */
  loadingStyle?: "pulse" | "sweep";
  /** Draws the shared wave while `status` is `loading`. Turn it off for a chart that draws its own placeholder. On by default. */
  placeholderLine?: boolean;
  /** Tweens the y scale, and the values drawn, when the data changes, instead of jumping. On by default; reduced motion skips it. */
  yDomainTween?: boolean;
  /** How long that tween takes, in milliseconds. It is 500 by default. */
  yDomainTweenDuration?: number;
  /** What the placeholder says. The language's "Loading the chart" by default, and `false` for nothing. */
  loadingLabel?: React.ReactNode | false;
  /** What a chart with no rows says. */
  emptyLabel?: React.ReactNode;
  /** Plays the series in from the start edge. On by default; reduced motion skips it. */
  animate?: boolean;
  /** The name of the kind of chart, in the one-line summary. Each chart sets its own. */
  name?: string;
  /** A sentence added to the summary, for what the chart is about. */
  description?: string;
  /**
   * The default colors of the series. `theme`, the default, is the theme's own chart colors, so a base
   * or an accent you chose colors the charts. `default` (indigo, amber, teal, rose, violet), `ocean`,
   * `sunset` and `grove` are colorful sets, and `monochrome` is the text color and steps of it. A project
   * overrides one in CSS with `--ok-series-1` to `--ok-series-5`.
   */
  palette?: ChartPalette;
  /** Your own colors, by the place of the series: any CSS color or `chart-1` to `chart-5`. They win over `palette`, and a series' own `color` wins over them. */
  colors?: string[];
  /** The language of the numbers and dates. It is the language of the page by default. */
  locale?: string;
  /** The time zone dates are written in. UTC by default, so a date reads the same everywhere. */
  timeZone?: string;
  /** How an x value is written: on an axis (`tick`) or in full (`label`). */
  formatX?: (value: XValue, mode: "tick" | "label") => string;
  /** How a value is written, for the axes, the tooltip and the table. */
  formatValue?: (value: number, dataKey?: string) => string;
  /** The series that are hidden, by key. Leave it out to let the legend keep them. */
  hiddenSeries?: string[];
  onHiddenSeriesChange?: (hidden: string[]) => void;
  /** Lets a range be picked by dragging across the plot, or with Shift and the arrow keys. */
  selectable?: boolean;
  onSelectionChange?: (range: { from: number; to: number } | null) => void;
  /** Called when the active point changes: its index in the data, or `null`. */
  onActiveChange?: (index: number | null) => void;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
} & (
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-labelledby": string; "aria-label"?: string }
);

// The series reveal as a clip that opens from the start edge to the end edge. The clip leaves 12px of
// room round the plot so a stroke, a dot or a glow at the edge is not cut, and a clip-path has no
// utility, so it is a style that follows the state and the direction.
const REVEAL_OPEN = "inset(-12px)";
const REVEAL_SHUT = "inset(-12px 100% -12px -12px)";
const REVEAL_SHUT_RTL = "inset(-12px -12px -12px 100%)";

const DEFAULT_ASPECT = 2;
const SLOT_NAMES: ChartSlot[] = [
  "grid",
  "series",
  "overlay",
  "html",
  "legend-top",
  "legend-bottom",
];

function Chart(props: ChartProps) {
  const {
    data,
    xKey = "date",
    xType,
    xDomain,
    yDomain: yDomainProp,
    zeroBased = true,
    stackMode = "stacked",
    bandPadding,
    margin: marginProp,
    aspectRatio = DEFAULT_ASPECT,
    height: heightProp,
    surface = false,
    dir: dirProp = "auto",
    status = "ready",
    loadingStyle = "pulse",
    placeholderLine = true,
    yDomainTween = true,
    yDomainTweenDuration = 500,
    loadingLabel,
    emptyLabel,
    animate = true,
    name,
    description,
    locale,
    timeZone = "UTC",
    palette = "theme",
    colors,
    formatX: formatXProp,
    formatValue: formatValueProp,
    hiddenSeries,
    onHiddenSeriesChange,
    selectable = false,
    onSelectionChange,
    onActiveChange,
    className,
    style,
    children,
  } = props;
  const messages = useMessages();
  const language = useLocale();
  const tag = locale ?? language;
  const formatters = React.useMemo(() => createFormatters(tag, timeZone), [tag, timeZone]);

  const store = React.useMemo(() => createStore(), []);
  const boxRef = React.useRef<HTMLDivElement | null>(null);
  const overlayRef = React.useRef<HTMLDivElement | null>(null);
  const summaryId = React.useId();
  const hintId = React.useId();
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  const [measuredDir, setMeasuredDir] = React.useState<Direction>("ltr");
  const [slots, setSlots] = React.useState<ChartContextValue["slots"]>({});
  const [registered, setRegistered] = React.useState<Map<string, SeriesInput>>(() => new Map());
  const [extents, setExtents] = React.useState<Map<string, { yAxisId: string; extent: Extent }>>(
    () => new Map(),
  );
  const [insets, setInsets] = React.useState<Map<string, { side: InsetSide; size: number }>>(
    () => new Map(),
  );
  const [ownHidden, setOwnHidden] = React.useState<string[]>([]);
  const [revealed, setRevealed] = React.useState(false);

  // The slots a part draws into, kept as state so a part renders as soon as its layer exists. The
  // callbacks are made once, so React does not detach and attach them on every render.
  const slotRefs = React.useMemo(() => {
    const refs = {} as Record<ChartSlot, (element: Element | null) => void>;
    for (const slot of SLOT_NAMES) {
      refs[slot] = (element) =>
        setSlots((current) =>
          current[slot] === element ? current : { ...current, [slot]: element },
        );
    }
    return refs;
  }, []);

  const dir: Direction = dirProp === "auto" ? measuredDir : dirProp;
  const rtl = dir === "rtl";

  // Measure before the first paint, then follow the box. The direction is read in the same place.
  useIsoLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => {
      const rect = box.getBoundingClientRect();
      setSize((current) =>
        current.width === rect.width && current.height === rect.height
          ? current
          : { width: rect.width, height: rect.height },
      );
      setMeasuredDir(getComputedStyle(box).direction === "rtl" ? "rtl" : "ltr");
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const registerSeries = React.useCallback((id: string, input: SeriesInput) => {
    setRegistered((current) => new Map(current).set(id, input));
    return () =>
      setRegistered((current) => {
        const next = new Map(current);
        next.delete(id);
        return next;
      });
  }, []);
  const registerExtent = React.useCallback((id: string, yAxisId: string, extent: Extent | null) => {
    setExtents((current) => {
      const next = new Map(current);
      if (extent) next.set(id, { yAxisId, extent });
      else next.delete(id);
      return next;
    });
  }, []);
  const [noteSets, setNoteSets] = React.useState<
    Map<string, Array<{ index: number; note: ChartNote }>>
  >(() => new Map());
  const registerNotes = React.useCallback(
    (id: string, notes: Array<{ index: number; note: ChartNote }> | null) => {
      setNoteSets((current) => {
        const next = new Map(current);
        if (notes && notes.length > 0) next.set(id, notes);
        else next.delete(id);
        return next;
      });
    },
    [],
  );
  const notesByIndex = React.useMemo(() => {
    const byIndex = new Map<number, ChartNote[]>();
    for (const notes of noteSets.values()) {
      for (const { index, note } of notes)
        byIndex.set(index, [...(byIndex.get(index) ?? []), note]);
    }
    return byIndex;
  }, [noteSets]);
  const [tintSets, setTintSets] = React.useState<Map<string, ChartAxisTint>>(() => new Map());
  const registerTint = React.useCallback((id: string, tint: ChartAxisTint | null) => {
    setTintSets((current) => {
      const next = new Map(current);
      if (tint) next.set(id, tint);
      else next.delete(id);
      return next;
    });
  }, []);
  const tints = React.useMemo(() => [...tintSets.values()], [tintSets]);
  const [rangeSets, setRangeSets] = React.useState<Map<string, ChartRange>>(() => new Map());
  const registerRange = React.useCallback((id: string, range: ChartRange | null) => {
    setRangeSets((current) => {
      const next = new Map(current);
      if (range) next.set(id, range);
      else next.delete(id);
      return next;
    });
  }, []);
  const [pills, setPills] = React.useState(0);
  const registerPill = React.useCallback(() => {
    setPills((count) => count + 1);
    return () => setPills((count) => count - 1);
  }, []);
  const registerInset = React.useCallback((id: string, side: InsetSide, sizeValue: number) => {
    setInsets((current) => new Map(current).set(id, { side, size: sizeValue }));
    return () =>
      setInsets((current) => {
        const next = new Map(current);
        next.delete(id);
        return next;
      });
  }, []);

  const hidden = hiddenSeries ?? ownHidden;
  const hiddenKeys = React.useMemo(() => new Set(hidden), [hidden]);
  const toggleSeries = React.useCallback(
    (dataKey: string, visible?: boolean) => {
      const shown = visible ?? hiddenKeys.has(dataKey);
      const next = shown ? hidden.filter((key) => key !== dataKey) : [...hidden, dataKey];
      setOwnHidden(next);
      onHiddenSeriesChange?.(next);
    },
    [hidden, hiddenKeys, onHiddenSeriesChange],
  );

  const allSeries = React.useMemo<ChartSeries[]>(() => {
    const result: ChartSeries[] = [];
    const seen = new Set<string>();
    for (const input of registered.values()) {
      const dedupe = `${input.kind}:${input.dataKey}`;
      if (seen.has(dedupe)) continue;
      seen.add(dedupe);
      const index = result.length;
      result.push({
        dataKey: input.dataKey,
        label: input.label ?? input.dataKey,
        color: resolveColor(input.color, index, palette, colors),
        kind: input.kind,
        yAxisId: input.yAxisId ?? DEFAULT_Y_AXIS_ID,
        stackId: input.stackId,
        index,
        marker: seriesMarker(index),
        dash: seriesDash(index),
      });
    }
    return result;
  }, [registered, palette, colors]);
  const series = React.useMemo(
    () => allSeries.filter((entry) => !hiddenKeys.has(entry.dataKey)),
    [allSeries, hiddenKeys],
  );

  const margin = React.useMemo<Margin>(() => {
    const base = resolveMargin(marginProp);
    const added: Margin = { top: 0, end: 0, bottom: 0, start: 0 };
    for (const inset of insets.values()) added[inset.side] += inset.size;
    return {
      top: base.top + added.top,
      end: base.end + added.end,
      bottom: base.bottom + added.bottom,
      start: base.start + added.start,
    };
  }, [marginProp, insets]);

  const { width, height } = size;
  const innerWidth = Math.max(0, width - margin.start - margin.end);
  const innerHeight = Math.max(0, height - margin.top - margin.bottom);
  const box = { x: rtl ? margin.end : margin.start, y: margin.top };

  const loading = status === "loading";
  const phase = useLoadPhase(loading, animate);
  const ready = !loading && data.length > 0;
  const xKind = xType ?? detectXKind(data, xKey);

  const xValues = React.useMemo(() => data.map((datum) => readX(datum, xKey)), [data, xKey]);
  const horizontal = React.useMemo(
    () =>
      xPositions({
        kind: xKind,
        values: xValues,
        width: innerWidth,
        dir,
        domain: xDomain,
        padding: bandPadding,
      }),
    [xKind, xValues, innerWidth, dir, xDomain, bandPadding],
  );
  const { positions, scale: xScale, band } = horizontal;
  const xSpan = React.useMemo(() => {
    if (!xScale) return 0;
    const domain = xScale.domain().map(xNumber);
    return Math.abs((domain[1] ?? 0) - (domain[0] ?? 0));
  }, [xScale]);

  const columns = React.useMemo(() => {
    const result: Record<string, Array<number | null>> = {};
    for (const entry of allSeries) {
      result[entry.dataKey] = data.map((datum) => readNumber(datum, entry.dataKey));
    }
    return result;
  }, [data, allSeries]);

  const reduced = usePrefersReducedMotion();
  // The data runs into the next set over `yDomainTweenDuration`: the values drawn are blended from the old
  // rows, taken to the new count, and the y scale moves with them. The first data, a loading chart and
  // reduced motion change at once. The reveal does not play again.
  const tweening = yDomainTween && ready && width > 0 && !reduced;
  const columnsKey = React.useMemo(
    () =>
      Object.entries(columns)
        .map(([key, values]) => `${key}:${values.join(",")}`)
        .join(";"),
    [columns],
  );
  const drawn = useTween(columns, columnsKey, tweening, yDomainTweenDuration, blendColumns);

  // What each series is drawn from, with stacks worked out. The target is the data as it is, for the scale.
  const plottedTarget = React.useMemo(
    () => buildPlotted(series, columns, stackMode),
    [series, columns, stackMode],
  );
  const plotted = React.useMemo(
    () => (drawn === columns ? plottedTarget : buildPlotted(series, drawn, stackMode)),
    [drawn, columns, plottedTarget, series, stackMode],
  );

  const yTargets = React.useMemo(() => {
    const byAxis = new Map<string, Extent[]>();
    const add = (axis: string, extent: Extent | null) => {
      if (extent) byAxis.set(axis, [...(byAxis.get(axis) ?? []), extent]);
    };
    for (const entry of series) {
      const shape = plottedTarget[entry.dataKey];
      if (!shape) continue;
      add(entry.yAxisId, extentOf(shape.top));
      if (entry.stackId !== undefined) add(entry.yAxisId, extentOf(shape.base));
    }
    for (const { yAxisId, extent } of extents.values()) add(yAxisId, extent);
    if (!byAxis.has(DEFAULT_Y_AXIS_ID)) byAxis.set(DEFAULT_Y_AXIS_ID, []);
    const fixedFor = (axis: string) => {
      if (!yDomainProp) return undefined;
      if (Array.isArray(yDomainProp)) return axis === DEFAULT_Y_AXIS_ID ? yDomainProp : undefined;
      return yDomainProp[axis];
    };
    const result: Record<string, YDomain> = {};
    for (const [axis, list] of byAxis) {
      const fixed = fixedFor(axis);
      result[axis] = niceDomain(list, {
        zeroBased,
        min: fixed?.[0],
        max: fixed?.[1],
      });
    }
    return result;
  }, [series, plottedTarget, extents, yDomainProp, zeroBased]);
  const domainsKey = React.useMemo(
    () =>
      Object.entries(yTargets)
        .map(([axis, domain]) => `${axis}:${domain[0]}:${domain[1]}`)
        .join(";"),
    [yTargets],
  );
  const yDomains = useTween(yTargets, domainsKey, tweening, yDomainTweenDuration, blendDomains);

  const yScales = React.useMemo(() => {
    const result: ChartContextValue["yScales"] = {};
    for (const [axis, domain] of Object.entries(yDomains)) {
      result[axis] = createYScale(domain, innerHeight);
    }
    return result;
  }, [yDomains, innerHeight]);

  const formatX = React.useCallback(
    (value: XValue, mode: "tick" | "label") => {
      if (formatXProp) return formatXProp(value, mode);
      if (value instanceof Date) {
        return mode === "tick" ? formatters.tick(value, xSpan) : formatters.long(value);
      }
      if (typeof value === "number") return formatters.number(value);
      return value;
    },
    [formatXProp, formatters, xSpan],
  );
  const formatValue = React.useCallback(
    (value: number, dataKey?: string) =>
      formatValueProp ? formatValueProp(value, dataKey) : formatters.number(value),
    [formatValueProp, formatters],
  );

  const pointAt = React.useCallback(
    (index: number): ChartPoint | null => {
      const datum = data[index];
      if (!datum) return null;
      const xValue = xValues[index]!;
      return {
        index,
        datum,
        xValue,
        label: formatX(xValue, "label"),
        notes: notesByIndex.get(index) ?? [],
        x: positions[index] ?? 0,
        rows: [
          ...series.map((entry): ChartPointRow => {
            const value = columns[entry.dataKey]?.[index] ?? null;
            const top = plotted[entry.dataKey]?.top[index] ?? null;
            const scale = yScales[entry.yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
            return {
              key: entry.dataKey,
              label: entry.label,
              color: entry.color,
              kind: entry.kind,
              marker: entry.marker,
              dash: entry.dash,
              value,
              text: value === null ? messages.chartNoValue : formatValue(value, entry.dataKey),
              y: top === null || !scale ? null : scale(top),
            };
          }),
          ...[...rangeSets.values()].flatMap((range): ChartPointRow[] => {
            const low = readNumber(datum, range.lowerKey);
            const high = readNumber(datum, range.upperKey);
            const scale = yScales[range.yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
            if (low === null || high === null || !scale) return [];
            return [
              {
                key: `range:${range.upperKey}:${range.lowerKey}`,
                label: range.label,
                color: range.color,
                kind: "area",
                marker: "square",
                dash: undefined,
                value: high,
                text: `${formatValue(low, range.lowerKey)} – ${formatValue(high, range.upperKey)}`,
                y: null,
                edges: [
                  { dataKey: range.upperKey, y: scale(high) },
                  { dataKey: range.lowerKey, y: scale(low) },
                ],
              },
            ];
          }),
        ],
      };
    },
    [
      data,
      xValues,
      formatX,
      notesByIndex,
      positions,
      series,
      columns,
      plotted,
      yScales,
      messages,
      formatValue,
      rangeSets,
    ],
  );

  const inline = React.useCallback(
    (x: number) => inlineOffset(box.x + x, width, dir),
    [box.x, width, dir],
  );

  // The entrance is given leave to run once there is something to draw: the class that holds the
  // series clipped is let go the frame after, so the clip eases open instead of starting open.
  const showing = ready && width > 0 && (phase === "revealing" || phase === "ready");
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setRevealed(showing));
    return () => cancelAnimationFrame(frame);
  }, [showing]);

  // --- Pointer and keyboard ---

  const latest = React.useRef({ positions, onSelectionChange, onActiveChange });
  useIsoLayoutEffect(() => {
    latest.current = { positions, onSelectionChange, onActiveChange };
  });

  const activate = React.useCallback(
    (index: number | null, source: "pointer" | "keyboard") => {
      const before = store.get().active;
      store.set({ active: index === null ? null : { index, source } });
      if ((before?.index ?? null) !== index) latest.current.onActiveChange?.(index);
    },
    [store],
  );

  const indexAt = (event: React.PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    store.set({ pointer: { x: event.clientX - rect.left, y: event.clientY - rect.top } });
    return nearestIndex(latest.current.positions, event.clientX - rect.left);
  };

  const commitSelection = (selection: ChartSelection | null) => {
    store.set({ selection });
    latest.current.onSelectionChange?.(
      selection && selection.from !== selection.to
        ? { from: selection.from, to: selection.to }
        : null,
    );
  };

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const index = indexAt(event);
    if (index < 0) return;
    activate(index, "pointer");
    if (!selectable) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    store.set({ selection: { anchor: index, from: index, to: index, dragging: true } });
  }
  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const index = indexAt(event);
    if (index < 0) return;
    activate(index, "pointer");
    const selection = store.get().selection;
    if (selection?.dragging) {
      store.set({
        selection: {
          ...selection,
          from: Math.min(selection.anchor, index),
          to: Math.max(selection.anchor, index),
        },
      });
    }
  }
  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const selection = store.get().selection;
    if (selection?.dragging) {
      commitSelection(selection.from === selection.to ? null : { ...selection, dragging: false });
    }
    if (event.pointerType !== "mouse") {
      // A touch leaves the point where it was lifted; the next touch elsewhere moves it.
    }
  }
  function onPointerLeave(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    if (store.get().selection?.dragging) return;
    store.set({ pointer: null });
    if (store.get().active?.source === "pointer") activate(null, "pointer");
  }
  function onPointerCancel() {
    if (store.get().selection?.dragging) commitSelection(null);
    store.set({ pointer: null });
    activate(null, "pointer");
  }

  function onFocus(event: React.FocusEvent<HTMLDivElement>) {
    // Only a keyboard arrival lights a point: a click focuses the box too, and the pointer does the rest.
    if (!event.currentTarget.matches(":focus-visible") || data.length === 0) return;
    activate(store.get().active?.index ?? 0, "keyboard");
  }
  function onBlur() {
    if (store.get().active) activate(null, "keyboard");
  }
  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      if (store.get().selection) {
        commitSelection(null);
        setAnnouncement(messages.chartSelectionCleared);
      } else activate(null, "keyboard");
      return;
    }
    if (event.key === "Enter") {
      const index = store.get().active?.index;
      const notes = index === undefined ? [] : (notesByIndex.get(index) ?? []);
      if (notes.some((note) => note.onActivate)) {
        event.preventDefault();
        for (const note of notes) note.onActivate?.();
      }
      return;
    }
    const move = keyMove(event.key, dir);
    if (!move || data.length === 0) return;
    event.preventDefault();
    const current = store.get().active?.index ?? null;
    const next = moveIndex(current, move, data.length);
    activate(next, "keyboard");
    if (selectable && event.shiftKey) {
      const selection = store.get().selection;
      const anchor = selection?.anchor ?? current ?? next;
      store.set({
        selection: {
          anchor,
          from: Math.min(anchor, next),
          to: Math.max(anchor, next),
          dragging: false,
        },
      });
      onSelectionChange?.(
        anchor === next ? null : { from: Math.min(anchor, next), to: Math.max(anchor, next) },
      );
    }
  }

  // --- What a screen reader gets ---

  const active = React.useSyncExternalStore(
    store.subscribe,
    () => store.get().active,
    () => store.get().active,
  );
  const selection = React.useSyncExternalStore(
    store.subscribe,
    () => store.get().selection,
    () => store.get().selection,
  );
  const [selectionNote, setAnnouncement] = React.useState("");
  const announcement = (() => {
    if (active?.source === "keyboard") {
      const point = pointAt(active.index);
      if (point) {
        const values = formatters.list(point.rows.map((row) => `${row.label} ${row.text}`));
        const said = messages.chartPointAnnouncement(
          point.label,
          active.index + 1,
          data.length,
          values,
        );
        return point.notes.length > 0
          ? `${said} ${formatters.list(
              point.notes.map((note) =>
                note.description ? `${note.title} ${note.description}` : note.title,
              ),
            )}`
          : said;
      }
    }
    return selectionNote;
  })();
  React.useEffect(() => {
    if (!selection || selection.dragging || selection.from === selection.to) return;
    const from = pointAt(selection.from);
    const to = pointAt(selection.to);
    if (from && to) setAnnouncement(messages.chartSelectionAnnouncement(from.label, to.label));
  }, [selection, pointAt, messages]);

  const kindName = name ?? messages.chartRoleDescription;
  const summary = (() => {
    if (data.length === 0) return `${kindName}: ${messages.chartNoData}`;
    const first = formatX(xValues[0]!, "label");
    const last = formatX(xValues[xValues.length - 1]!, "label");
    const text = messages.chartSummary(kindName, series.length, data.length, first, last);
    return description ? `${text} ${description}` : text;
  })();

  const value: ChartContextValue = {
    data,
    xKey,
    xKind,
    xValues,
    positions,
    xScale,
    band,
    bandwidth: band?.bandwidth() ?? 0,
    yScales,
    yDomains,
    yTargets,
    noted: notesByIndex.size > 0,
    series,
    allSeries,
    hiddenKeys,
    toggleSeries,
    columns,
    plotted,
    stackMode,
    width,
    height,
    innerWidth,
    innerHeight,
    margin,
    box,
    dir,
    rtl,
    tag,
    palette,
    colors,
    formatters,
    formatX,
    formatValue,
    xSpan,
    status,
    loading,
    phase,
    ready,
    animate,
    revealed,
    slots,
    inline,
    pointAt,
    registerSeries,
    registerExtent,
    registerInset,
    registerPill,
    pill: pills > 0,
    registerNotes,
    registerTint,
    tints,
    registerRange,
    store,
  };

  const label = props["aria-label"];
  const labelledby = props["aria-labelledby"];
  const showPlot = width > 0 && height > 0;
  const placeholder = loading
    ? loadingLabel === false
      ? null
      : (loadingLabel ?? messages.chartLoading)
    : data.length === 0
      ? (emptyLabel ?? messages.chartNoData)
      : null;

  return (
    <ChartContext.Provider value={value}>
      <div
        data-slot="chart"
        dir={dirProp === "auto" ? undefined : dirProp}
        aria-busy={loading || undefined}
        className={cn(
          "ok-text relative flex w-full min-w-0 flex-col gap-3",
          surface ? CHART_SURFACE : "text-foreground",
          className,
        )}
        style={style}
      >
        <div ref={slotRefs["legend-top"]} className="empty:hidden" />
        <div
          ref={boxRef}
          className="relative w-full min-w-0"
          style={heightProp ? { height: heightProp } : { aspectRatio: String(aspectRatio) }}
        >
          {showPlot ? (
            <svg
              aria-hidden="true"
              focusable="false"
              width={width}
              height={height}
              className="absolute inset-0 overflow-visible"
            >
              <g transform={`translate(${box.x} ${box.y})`}>
                <g ref={slotRefs.grid} data-layer="grid" />
                {(loading || phase === "exiting") && placeholderLine ? (
                  <g
                    style={{
                      opacity: loading ? 1 : 0,
                      transition: `opacity ${LOAD_STEPS.exit}ms var(--ok-chart-reveal-ease)`,
                    }}
                  >
                    <LoadingLine style={loadingStyle} />
                  </g>
                ) : null}
                <g
                  ref={slotRefs.series}
                  data-layer="series"
                  data-revealed={revealed || !animate ? "" : undefined}
                  className={cn(
                    animate &&
                      "transition-[clip-path] duration-(--ok-chart-reveal-dur) ease-(--ok-chart-reveal-ease) motion-reduce:transition-none motion-reduce:duration-0",
                  )}
                  style={
                    animate
                      ? { clipPath: revealed ? REVEAL_OPEN : rtl ? REVEAL_SHUT_RTL : REVEAL_SHUT }
                      : undefined
                  }
                />
                <g ref={slotRefs.overlay} data-layer="overlay" />
              </g>
            </svg>
          ) : null}
          {showPlot ? (
            <div
              ref={overlayRef}
              data-slot="chart-plot"
              role="group"
              aria-roledescription={messages.chartRoleDescription}
              aria-label={label}
              aria-labelledby={labelledby}
              aria-describedby={`${summaryId} ${hintId}`}
              tabIndex={ready && phase === "ready" ? 0 : -1}
              className="ok-focus-ring absolute touch-pan-y outline-transparent"
              style={{
                insetInlineStart: margin.start,
                top: margin.top,
                width: innerWidth,
                height: innerHeight,
              }}
              onPointerDown={ready ? onPointerDown : undefined}
              onPointerMove={ready ? onPointerMove : undefined}
              onPointerUp={ready ? onPointerUp : undefined}
              onPointerLeave={ready ? onPointerLeave : undefined}
              onPointerCancel={ready ? onPointerCancel : undefined}
              onFocus={ready ? onFocus : undefined}
              onBlur={ready ? onBlur : undefined}
              onKeyDown={ready ? onKeyDown : undefined}
            />
          ) : null}
          <div
            ref={slotRefs.html}
            data-layer="html"
            className="pointer-events-none absolute inset-0"
          />
          <PlaceholderLabel text={placeholder} />
        </div>
        <div ref={slotRefs["legend-bottom"]} className="empty:hidden" />
        {/* Dates are written by the runtime's own locale data, which the server and the browser can differ on. */}
        <p id={summaryId} className="sr-only" suppressHydrationWarning>
          {summary}
        </p>
        <p id={hintId} className="sr-only">
          {messages.chartKeyboardHint}
        </p>
        <div role="status" aria-live="polite" className="sr-only">
          {announcement}
        </div>
        {ready ? <DataTable /> : null}
        {children}
      </div>
    </ChartContext.Provider>
  );
}

// The words over the plot while it loads or has no rows. When they are over they drift down, blur and fade,
// then leave, as the chart takes the data; reduced motion removes them at once.
function PlaceholderLabel({ text }: { text: React.ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const [last, setLast] = React.useState<React.ReactNode>(text);
  if (text !== null && text !== undefined && text !== last) setLast(text);
  const shown = text !== null && text !== undefined && text !== "";
  if (!shown && (reduced || last === null || last === undefined)) return null;
  const content = shown ? text : last;
  if (content === null || content === undefined) return null;
  return (
    <div
      role={shown ? "status" : undefined}
      aria-hidden={shown ? undefined : true}
      data-slot="chart-placeholder"
      onTransitionEnd={() => {
        if (!shown) setLast(null);
      }}
      className="pointer-events-none absolute inset-0 z-(--ok-z-sticky) flex items-center justify-center text-sm text-muted-foreground transition-[opacity,translate,filter] duration-(--ok-dur-modal) ease-(--ok-ease-out) motion-reduce:transition-none"
      style={
        shown
          ? undefined
          : { opacity: 0, translate: "0 30px", filter: "blur(4px)", transitionDuration: "450ms" }
      }
    >
      {content}
    </div>
  );
}

// A wave across the plot while the data is on the way: a fixed shape, not data. It `pulse`s, or a band of
// light `sweep`s across it, diagonal in the plot and from the start edge to the end edge.
function LoadingLine({ style }: { style: "pulse" | "sweep" }) {
  const { innerWidth, innerHeight, rtl } = useChart();
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const points = React.useMemo(
    () =>
      Array.from({ length: 24 }, (_, index) => ({
        x: (index / 23) * innerWidth,
        y: innerHeight * (0.5 - 0.22 * Math.sin(index / 3.2) - 0.08 * Math.sin(index / 1.3)),
      })),
    [innerWidth, innerHeight],
  );
  const d = linePath(points, "monotone");
  if (style === "sweep") {
    return (
      <g data-slot="chart-loading" data-style="sweep">
        <defs>
          <linearGradient
            id={id}
            gradientUnits="objectBoundingBox"
            x1={rtl ? 1 : 0}
            x2={rtl ? 0.6 : 0.4}
            y1={0}
            y2={0.3}
            spreadMethod="pad"
          >
            <stop offset={0} style={{ stopColor: "var(--foreground)", stopOpacity: 0 }} />
            <stop offset={0.5} style={{ stopColor: "var(--foreground)", stopOpacity: 0.85 }} />
            <stop offset={1} style={{ stopColor: "var(--foreground)", stopOpacity: 0 }} />
            {reduced ? null : (
              <animateTransform
                attributeName="gradientTransform"
                type="translate"
                from={rtl ? "0.4 0" : "-0.4 0"}
                to={rtl ? "-1 0" : "1 0"}
                dur="1.8s"
                repeatCount="indefinite"
              />
            )}
          </linearGradient>
        </defs>
        <path
          d={d}
          fill="none"
          strokeWidth={2}
          strokeLinecap="round"
          style={{ stroke: "var(--muted-foreground)", strokeOpacity: 0.3 }}
        />
        <path d={d} fill="none" stroke={`url(#${id})`} strokeWidth={2} strokeLinecap="round" />
      </g>
    );
  }
  return (
    <path
      data-slot="chart-loading"
      data-style="pulse"
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      className="animate-pulse text-muted-foreground/60 motion-reduce:animate-none"
    />
  );
}

// The data as a table nobody sees but a screen reader reaches, so every value is available
// without moving a point at a time.
function DataTable() {
  const { data, xValues, formatX, series, columns, formatValue } = useChart();
  const messages = useMessages();
  if (series.length === 0) return null;
  return (
    <div className="sr-only">
      <table>
        <caption>{messages.chartDataTableCaption}</caption>
        <thead>
          <tr>
            <td />
            {series.map((entry) => (
              <th key={entry.dataKey} scope="col">
                {entry.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((_, index) => (
            <tr key={index}>
              <th scope="row">{formatX(xValues[index]!, "label")}</th>
              {series.map((entry) => {
                const value = columns[entry.dataKey]?.[index] ?? null;
                return (
                  <td key={entry.dataKey}>
                    {value === null ? messages.chartNoValue : formatValue(value, entry.dataKey)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- Grid ------------------------------------------------------------------------------------------

type XTick = { x: number; label: string; index?: number; value?: XValue };

/**
 * The places along the x axis to label and to draw a vertical line, as `{ x, label }`. `data`
 * labels rows of the data, spread evenly, so a label sits under a point. `domain` is for a
 * continuous axis and labels round values of the axis itself, such as the first of each month.
 */
function useXTicks(count?: number, mode?: "data" | "domain"): XTick[] {
  const { xKind, xScale, xValues, positions, innerWidth, formatX, data } = useChart();
  return React.useMemo(() => {
    const wanted = count ?? tickCount(innerWidth, 72);
    if (mode === "domain" && xScale && xKind !== "band") {
      return xScale.ticks(wanted).map((value) => {
        const original = value instanceof Date ? value : Number(value);
        return { x: xScale(original as never), label: formatX(original, "tick"), value: original };
      });
    }
    return dataTickIndexes(data.length, wanted).map((index) => ({
      x: positions[index] ?? 0,
      label: formatX(xValues[index]!, "tick"),
      index,
    }));
  }, [count, mode, xKind, xScale, xValues, positions, innerWidth, formatX, data.length]);
}

type GridProps = {
  /** Horizontal lines at the ticks of a y axis. On by default. */
  horizontal?: boolean;
  /** Vertical lines at the ticks of the x axis. */
  vertical?: boolean;
  /** The axis the horizontal lines follow. */
  yAxisId?: string;
  numTicksRows?: number;
  numTicksColumns?: number;
  /** The y values of the horizontal lines. It wins over `numTicksRows`. */
  rowTickValues?: number[];
  /** The color of the lines. The border color of the theme by default. */
  stroke?: string;
  strokeOpacity?: number;
  strokeWidth?: number;
  /** The lines pulse with the placeholder while the chart is loading. On by default. */
  shimmer?: boolean;
  /** A dash pattern for the lines, such as `"4 4"`. It is solid by default. */
  strokeDasharray?: string;
  /** Values on the y axis to draw stronger, such as `[0]` for the break-even line. */
  highlightRowValues?: number[];
  highlightRowStroke?: string;
  highlightRowStrokeOpacity?: number;
  highlightRowStrokeWidth?: number;
  highlightRowStrokeDasharray?: string;
  /** The lines fade out toward both ends instead of stopping. Off by default. */
  fadeEdges?: boolean;
  /** The horizontal lines fade toward both ends. It follows `fadeEdges`. */
  fadeHorizontal?: boolean;
  /** The vertical lines fade toward both ends. It follows `fadeEdges`. */
  fadeVertical?: boolean;
  /** Leaves out the first and the last horizontal line. */
  hideHorizontalEdgeLines?: boolean;
  /** Leaves out the first and the last vertical line. */
  hideVerticalEdgeLines?: boolean;
};

/** Drops the first and the last of a list of ticks, when there is something between them. */
function inner<T>(ticks: readonly T[], hide: boolean): T[] {
  return hide && ticks.length > 2 ? ticks.slice(1, -1) : [...ticks];
}

/**
 * The panel a chart sits on is a raised surface, like the Card's: the raised fill set off by `shadow-md`
 * and no edge (`ok-edge-contrast` gives one back under more contrast and in forced colors), with the
 * space of a `sm` card. It is the only shadow of the stack: nothing inside the chart draws its own.
 */
const CHART_SURFACE =
  "ok-edge-contrast rounded-(--ok-radius-surface-lg) bg-(--ok-surface-raised) p-(--ok-space-inset-md) text-card-foreground shadow-md";

// A stroke that is clear at both ends and the line color, at full strength between. A line has no height, so the
// gradient is in the plot's own units, not the line's box.
function FadeGradient({
  id,
  color,
  x2 = 0,
  y2 = 0,
}: {
  id: string;
  color: string;
  x2?: number;
  y2?: number;
}) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={x2} y2={y2}>
      <stop offset={0} style={{ stopColor: color, stopOpacity: 0 }} />
      <stop offset={0.1} style={{ stopColor: color }} />
      <stop offset={0.9} style={{ stopColor: color }} />
      <stop offset={1} style={{ stopColor: color, stopOpacity: 0 }} />
    </linearGradient>
  );
}

// One horizontal line of the grid. It fades in when it is new and out when its value has left the axis.
function GridRow({
  y,
  width,
  stroke,
  strokeOpacity,
  strokeWidth,
  dasharray,
  gone,
  fresh,
}: {
  y: number;
  width: number;
  stroke: string;
  strokeOpacity: number;
  strokeWidth: number;
  dasharray: string | undefined;
  gone: boolean;
  fresh: boolean;
}) {
  const armed = useArmed(fresh);
  return (
    <line
      x1={0}
      x2={width}
      y1={y}
      y2={y}
      stroke={stroke}
      strokeOpacity={strokeOpacity}
      strokeWidth={strokeWidth}
      strokeDasharray={dasharray}
      style={{
        opacity: gone || !armed ? 0 : 1,
        transition: `opacity ${DURATION_MS.menu}ms var(--ok-ease-out)`,
      }}
      className="motion-reduce:transition-none"
    />
  );
}

/** Lines across the plot at the ticks of the axes, in the border color of the theme. */
function Grid({
  horizontal = true,
  vertical = false,
  yAxisId = DEFAULT_Y_AXIS_ID,
  numTicksRows,
  numTicksColumns,
  rowTickValues,
  stroke = "var(--chart-grid, var(--border))",
  strokeOpacity = 1,
  strokeWidth = 1,
  strokeDasharray,
  highlightRowValues,
  highlightRowStroke = "var(--chart-foreground-muted, var(--muted-foreground))",
  highlightRowStrokeOpacity = 1,
  highlightRowStrokeWidth = 1,
  highlightRowStrokeDasharray,
  fadeEdges = false,
  fadeHorizontal = fadeEdges,
  fadeVertical = fadeEdges,
  hideHorizontalEdgeLines = false,
  hideVerticalEdgeLines = false,
  shimmer = true,
}: GridProps) {
  const { yScales, yTargets, innerWidth, innerHeight, revealed, loading } = useChart();
  const fadeId = React.useId();
  const across = fadeHorizontal ? `url(#${fadeId}-across)` : stroke;
  const down = fadeVertical ? `url(#${fadeId}-down)` : stroke;
  const columns = inner(useXTicks(numTicksColumns, "data"), hideVerticalEdgeLines);
  const domain = yTargets[yAxisId] ?? yTargets[DEFAULT_Y_AXIS_ID]!;
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID]!;
  const rows = inner(
    rowTickValues ?? yTicks(domain, numTicksRows ?? tickCount(innerHeight, 44)),
    hideHorizontalEdgeLines,
  );
  // Lines of a rescaled axis fade out and in while they slide to their new places.
  const presence = useTickPresence(rows, revealed);
  const lines = [...rows, ...presence.leaving];
  return (
    <ChartPortal slot="grid">
      <g
        data-slot="chart-grid"
        aria-hidden="true"
        shapeRendering="crispEdges"
        className={shimmer && loading ? "animate-pulse motion-reduce:animate-none" : undefined}
      >
        {fadeHorizontal || fadeVertical ? (
          <defs>
            <FadeGradient id={`${fadeId}-across`} color={stroke} x2={innerWidth} />
            <FadeGradient id={`${fadeId}-down`} color={stroke} y2={innerHeight} />
          </defs>
        ) : null}
        {horizontal
          ? lines.map((tick) => (
              <GridRow
                key={`r${tick}`}
                y={scale(tick)}
                width={innerWidth}
                stroke={across}
                strokeOpacity={strokeOpacity}
                strokeWidth={strokeWidth}
                dasharray={strokeDasharray}
                gone={!rows.includes(tick)}
                fresh={presence.entering.includes(tick)}
              />
            ))
          : null}
        {vertical
          ? columns.map((tick) => (
              <line
                key={`c${tick.x}`}
                x1={tick.x}
                x2={tick.x}
                y1={0}
                y2={innerHeight}
                stroke={down}
                strokeOpacity={strokeOpacity}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
              />
            ))
          : null}
        {highlightRowValues?.map((tick) => (
          <line
            key={`h${tick}`}
            data-slot="chart-grid-highlight"
            x1={0}
            x2={innerWidth}
            y1={scale(tick)}
            y2={scale(tick)}
            stroke={highlightRowStroke}
            strokeOpacity={highlightRowStrokeOpacity}
            strokeWidth={highlightRowStrokeWidth}
            strokeDasharray={highlightRowStrokeDasharray}
          />
        ))}
      </g>
    </ChartPortal>
  );
}

// --- Axes ------------------------------------------------------------------------------------------

// A tick or an axis label: the 2xs step of the type scale (11px) and its Arabic leading, through `ok-text`.
// The box is the line's height, so an anchor centers it on its point (`-translate-y-1/2`) in either script.
const AXIS_LABEL = `${CHART_TICK} whitespace-nowrap text-(color:--chart-label,var(--muted-foreground)) tabular-nums`;

/** A label placed by its anchor: a box with no width at an offset along the inline axis, so the label grows from it whichever way the page reads. */
function ChartAnchor({
  inline,
  top,
  align,
  className,
  children,
}: {
  inline: number;
  top: number;
  align: "start" | "center" | "end";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "absolute flex w-0",
        align === "center" ? "justify-center" : align === "end" ? "justify-end" : "justify-start",
        className,
      )}
      style={{ insetInlineStart: inline, top }}
    >
      {children}
    </span>
  );
}

/** A number of labels, or one for each width of the chart: `sm` from 640 pixels, `md` 768, `lg` 1024, `xl` 1280. */
type ChartLabelCount =
  | number
  | { base?: number; sm?: number; md?: number; lg?: number; xl?: number };

function labelCount(count: ChartLabelCount | undefined, width: number): number | undefined {
  if (count === undefined || typeof count === "number") return count;
  const steps = [
    [1280, count.xl],
    [1024, count.lg],
    [768, count.md],
    [640, count.sm],
    [0, count.base],
  ] as const;
  return steps.find(([from, value]) => width >= from && value !== undefined)?.[1];
}

type XAxisProps = {
  /** How many labels, or how many at each width of the chart. By default as many as fit. */
  numTicks?: ChartLabelCount;
  /** `data` labels rows of the data, so a label is under a point. `domain` labels round values of a continuous axis. */
  tickMode?: "data" | "domain";
  /** How an x value is written on the axis. */
  format?: (value: XValue) => string;
  /** A label for each row of the data, in place of the written x value. */
  labels?: string[];
  /**
   * How the labels react to the pointer. `fade` hides the ones under the date pill and fades them back in beside it,
   * `highlight` darkens the ones near the pointer, and `none` leaves them. `auto` is `fade` while a tooltip draws a
   * date pill and `highlight` otherwise.
   */
  hoverEffect?: "auto" | "fade" | "highlight" | "none";
  /** With `fade`, half the width of the date pill in pixels: the stretch where labels are hidden. It is 50 by default. */
  tickerHalfWidth?: number;
  /** With `highlight`, the color of the label of the active row. */
  activeLabelColor?: string;
  /** With `highlight`, the color labels near the pointer move toward. It follows `activeLabelColor`. */
  nearbyLabelColor?: string;
  /** With `highlight`, how far in pixels from the pointer the color reaches. It is 80 by default. */
  highlightRadius?: number;
  /** A class for each label. */
  labelClassName?: string;
};

const X_AXIS_ROOM = 28;

/** A label hides under the date pill and fades back in over 20 pixels beside it. */
function labelOpacity(x: number, crosshair: number | null, half = 50): number {
  if (crosshair === null) return 1;
  const buffer = 20;
  const distance = Math.abs(x - crosshair);
  if (distance < half) return 0;
  if (distance < half + buffer) return (distance - half) / buffer;
  return 1;
}

/** The color of a label near the pointer: full on the active row, mixed by its distance beside it. */
function labelHighlight(
  active: boolean,
  x: number,
  crosshair: number | null,
  radius: number,
  activeColor: string,
  nearbyColor: string,
): string | undefined {
  if (crosshair === null) return undefined;
  if (active) return activeColor;
  if (radius <= 0) return undefined;
  const strength = Math.round(Math.max(0, 1 - Math.abs(x - crosshair) / radius) * 100);
  return strength > 0
    ? `color-mix(in oklab, ${nearbyColor} ${strength}%, var(--chart-label, var(--muted-foreground)))`
    : undefined;
}

/** The labels under the plot. They run from the start edge to the end edge, and are read in the language of the page. */
function XAxis({
  numTicks,
  tickMode = "data",
  format,
  labels,
  hoverEffect = "auto",
  tickerHalfWidth = 50,
  activeLabelColor = "var(--chart-foreground, var(--foreground))",
  nearbyLabelColor = activeLabelColor,
  highlightRadius = 80,
  labelClassName,
}: XAxisProps) {
  const {
    registerInset,
    box,
    width,
    innerHeight,
    inline,
    xValues,
    formatX,
    ready,
    pill,
    positions,
  } = useChart();
  const active = useChartActive();
  const crosshair = active ? (positions[active.index] ?? null) : null;
  const effect = hoverEffect === "auto" ? (pill ? "fade" : "highlight") : hoverEffect;
  const id = React.useId();
  React.useEffect(() => registerInset(id, "bottom", X_AXIS_ROOM), [registerInset, id]);
  const ticks = useXTicks(labelCount(numTicks, width), tickMode);
  if (!ready) return null;
  const write = (index: number) =>
    labels?.[index] ?? (format ? format(xValues[index]!) : formatX(xValues[index]!, "tick"));
  const activeText = active ? write(active.index) : null;
  return (
    <ChartPortal slot="html">
      <div aria-hidden="true" data-slot="chart-x-axis">
        {ticks.map((tick) => {
          const text =
            tick.index !== undefined
              ? write(tick.index)
              : format && tick.value !== undefined
                ? format(tick.value)
                : tick.label;
          return (
            <ChartAnchor
              key={`${tick.x}-${tick.label}`}
              inline={inline(tick.x)}
              top={box.y + innerHeight + 16}
              align="center"
              className="-translate-y-1/2"
            >
              <bdi
                className={cn(AXIS_LABEL, labelClassName)}
                style={{
                  opacity: effect === "fade" ? labelOpacity(tick.x, crosshair, tickerHalfWidth) : 1,
                  color:
                    effect === "highlight"
                      ? labelHighlight(
                          text === activeText,
                          tick.x,
                          crosshair,
                          highlightRadius,
                          activeLabelColor,
                          nearbyLabelColor,
                        )
                      : undefined,
                  transition:
                    "opacity 0.4s var(--ok-ease-in-out), color var(--ok-dur-base) var(--ok-ease-out)",
                }}
              >
                {text}
              </bdi>
            </ChartAnchor>
          );
        })}
      </div>
    </ChartPortal>
  );
}

// Fades its content in, after `delay`, when it mounts as new, and out when `show` goes false.
function Fade({
  show,
  animateIn,
  delay,
  children,
}: {
  show: boolean;
  animateIn: boolean;
  delay: number;
  children: React.ReactNode;
}) {
  const armed = useArmed(animateIn);
  return (
    <span
      className="inline-flex motion-reduce:transition-none"
      style={{
        opacity: show && armed ? 1 : 0,
        transition: `opacity ${DURATION_MS.menu}ms var(--ok-ease-out) ${show ? delay : 0}ms`,
      }}
    >
      {children}
    </span>
  );
}

type YAxisProps = {
  /** The axis it labels: `start` (the default) or `end`, or the id series name in `yAxisId`. */
  yAxisId?: string;
  /** Which edge it sits at. It is the start edge for the axis with id `start`, and the end edge for `end`. */
  orientation?: "start" | "end";
  numTicks?: number;
  /** How a tick is written. */
  format?: (value: number) => string;
  /** The same as `format`. */
  formatValue?: (value: number) => string;
  /** Writes large numbers short, such as 1.5K for 1500. On by default. */
  formatLargeNumbers?: boolean;
};

/** The value labels beside the plot, at the start edge or the end edge. Two axes make a chart with two scales. */
function YAxis({
  yAxisId = DEFAULT_Y_AXIS_ID,
  orientation,
  numTicks,
  format,
  formatValue,
  formatLargeNumbers = true,
}: YAxisProps) {
  const {
    registerInset,
    yScales,
    yTargets,
    innerHeight,
    margin,
    innerWidth,
    box,
    formatters,
    stackMode,
    allSeries,
    revealed,
    tints,
  } = useChart();
  const valuePill = useChartState((state) => state.valuePill);
  const id = React.useId();
  const side = orientation ?? (yAxisId === "end" ? "end" : "start");
  const domain = yTargets[yAxisId] ?? yTargets[DEFAULT_Y_AXIS_ID]!;
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID]!;
  const percent =
    stackMode === "percent" &&
    allSeries.some((entry) => entry.yAxisId === yAxisId && entry.stackId !== undefined);
  const write =
    format ??
    formatValue ??
    (percent ? formatters.percent : formatLargeNumbers ? formatters.compact : formatters.number);
  const tintOf = (tick: number) =>
    tints.find(
      (tint) =>
        tint.yAxisId === yAxisId &&
        tick >= (tint.low ?? Number.NEGATIVE_INFINITY) &&
        tick <= (tint.high ?? Number.POSITIVE_INFINITY),
    )?.color;
  // A label hides under the value pill of a crosshair on this axis and fades back in beside it.
  const clear = (tick: number) =>
    valuePill?.yAxisId === yAxisId
      ? Math.min(1, Math.max(0, (Math.abs(scale(tick) - valuePill.y) - 16) / 20))
      : 1;
  const ticks = yTicks(domain, numTicks ?? tickCount(innerHeight, 44));
  // The labels of a rescaled axis: the old ones fade out where they slide to, the new ones cascade in.
  const presence = useTickPresence(ticks, revealed);
  const labels = [...ticks, ...presence.leaving].map((tick) => ({
    tick,
    text: write(tick),
    gone: !ticks.includes(tick),
    entering: presence.entering.indexOf(tick),
  }));
  const longest = labels
    .filter((label) => !label.gone)
    .reduce((most, label) => Math.max(most, label.text.length), 1);
  const room = Math.ceil(longest * 6.6 + 12);
  React.useEffect(() => registerInset(id, side, room), [registerInset, id, side, room]);
  return (
    <ChartPortal slot="html">
      <div aria-hidden="true" data-slot="chart-y-axis" data-side={side}>
        {labels.map(({ tick, text, gone, entering }) => (
          <ChartAnchor
            key={tick}
            inline={side === "start" ? margin.start - 8 : margin.start + innerWidth + 8}
            top={box.y + scale(tick)}
            align={side === "start" ? "end" : "start"}
            className="-translate-y-1/2"
          >
            <Fade show={!gone} animateIn={entering >= 0} delay={Math.max(0, entering) * 40}>
              <bdi
                dir="ltr"
                className={AXIS_LABEL}
                style={{
                  color: tintOf(tick),
                  opacity: clear(tick),
                  transition: "opacity 0.4s var(--ok-ease-in-out)",
                }}
              >
                {text}
              </bdi>
            </Fade>
          </ChartAnchor>
        ))}
      </div>
    </ChartPortal>
  );
}

// --- Tooltip, crosshair and dots -------------------------------------------------------------------

const PILL_HALF = 52;
// The room a tooltip leaves at the top of the plot for the markers pinned there.
const NOTED_ROOM = 44;

// One character of a number or a date that rolls when it changes: the old one slides up and out while the
// new one slides in from below, as the digits of a Countdown do. A character is known by its place from the
// end, so a value that gains a digit keeps the others where they are. Reduced motion replaces it at once.
const ROLL = {
  from: { transform: "translateY(70%)", opacity: 0 },
  to: { transform: "translateY(0%)", opacity: 1 },
  out: { transform: "translateY(-70%)", opacity: 0 },
} as const;

function RollCell({ char, reduced }: { char: string; reduced: boolean }) {
  const [shown, setShown] = React.useState<{ char: string; leaving: string | null; run: number }>({
    char,
    leaving: null,
    run: 0,
  });
  if (shown.char !== char) {
    setShown({
      char,
      leaving: reduced ? null : shown.char,
      run: shown.run + 1,
    });
  }
  const entering = React.useRef<HTMLSpanElement>(null);
  const leaving = React.useRef<HTMLSpanElement>(null);
  const run = shown.run;
  const away = shown.leaving !== null;
  React.useEffect(() => {
    if (run === 0 || reduced) return;
    const options = {
      duration: DURATION_MS.menu,
      easing: `cubic-bezier(${EASE_OUT.join(",")})`,
      fill: "both" as const,
    };
    entering.current?.animate?.([ROLL.from, ROLL.to], options);
    const out = leaving.current?.animate?.([ROLL.to, ROLL.out], options);
    if (out)
      out.onfinish = () =>
        setShown((state) => (state.run === run ? { ...state, leaving: null } : state));
    else setShown((state) => (state.run === run ? { ...state, leaving: null } : state));
  }, [run, away, reduced]);
  return (
    <span className="relative inline-grid overflow-hidden text-center">
      {shown.leaving !== null ? (
        <span
          ref={leaving}
          aria-hidden="true"
          className="col-start-1 row-start-1 block whitespace-pre"
        >
          {shown.leaving}
        </span>
      ) : null}
      <span ref={entering} className="col-start-1 row-start-1 block whitespace-pre">
        {char}
      </span>
    </span>
  );
}

// A number inside a text: its digits and the separators between them.
const NUMBER_RUN = /[0-9\u0660-\u0669][0-9\u0660-\u0669.,\u066B\u066C]*/g;

/**
 * A text whose numbers roll when they change: each digit and separator of a number slides out as the next
 * one slides in, as the digits of a Countdown do. The words around the numbers stay as they are, in the
 * direction of the page, so Arabic letters keep their shapes and their order. A number is read left to right
 * in either direction, and a digit is known by its place from the end of its number.
 */
function RollingText({ text, className }: { text: string; className?: string }) {
  const reduced = usePrefersReducedMotion();
  const parts: Array<{ text: string; number: boolean }> = [];
  let last = 0;
  for (const match of text.matchAll(NUMBER_RUN)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index), number: false });
    parts.push({ text: match[0], number: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), number: false });
  const numbers = parts.filter((part) => part.number).length;
  let seen = 0;
  return (
    <span data-slot="chart-roll" className={cn("inline-flex", className)}>
      {parts.map((part, index) => {
        if (!part.number) {
          return (
            <span key={`t${index}`} className="whitespace-pre">
              {part.text}
            </span>
          );
        }
        const fromEnd = numbers - 1 - seen;
        seen += 1;
        const chars = [...part.text];
        return (
          <bdi key={`n${fromEnd}`} dir="ltr" className="inline-flex">
            {chars.map((char, at) => (
              <RollCell key={chars.length - at} char={char} reduced={reduced} />
            ))}
          </bdi>
        );
      })}
    </span>
  );
}

/** A row you write yourself for the panel of a tooltip. */
type ChartTooltipRow = { key?: string; color: string; label: string; value: string | number };

/** How the date pill swells with speed: its growth, its extra stretch along the way, and the speed that counts as full. */
type ChartPillVelocity = { scale?: number; stretch?: number; maxVelocity?: number };

type ChartTooltipProps = {
  /** A vertical line at the active point. On by default. */
  showCrosshair?: boolean;
  /** A dot on each series at the active point. On by default. */
  showDots?: boolean;
  /** The crosshair fades out at both ends. On by default. Same as `indicatorFadeEdges="none"` when `false`. */
  fadeCrosshair?: boolean;
  /** Which ends of the crosshair fade. `both` by default. */
  indicatorFadeEdges?: "both" | "top" | "bottom" | "none";
  /** How much of the crosshair the fade takes at each end, as a share of its height from 0 to 50. It is 25 by default. */
  indicatorFadeLength?: number;
  /** The color of the crosshair, or one for each point. The strong border of the theme by default. */
  indicatorColor?: string | ((point: ChartPoint) => string);
  /** The color the crosshair ramps to at its bottom, from `indicatorColor` at the top. */
  indicatorEndColor?: string;
  /** A dash pattern for the crosshair, such as `"4 4"`. It is solid by default. */
  indicatorDasharray?: string;
  /** Where the crosshair ends: `plot` runs the full height, `point` stops at the lowest dot. */
  indicatorEnd?: "plot" | "point";
  /** A filled `dot` with a soft ring round it, the default, or an outlined `ring`. */
  dotVariant?: "dot" | "ring";
  /** The radius of a dot, or half the side of a ring, in pixels. It is 4 by default. */
  dotSize?: number;
  /** Multiplies `dotSize`. */
  dotScale?: number;
  /** The radius of the soft ring round a dot, as a multiple of its size. It is 2.25 by default. */
  dotHaloScale?: number;
  /** A soft ring round each dot. On by default. */
  showHalo?: boolean;
  /** Blurs the ring into a glow, in pixels. It is 0 by default. */
  dotHaloBlur?: number;
  /** The opacity of the ring, from 0 to 1. It is 0.18 by default. */
  dotHaloOpacity?: number;
  /** The corner radius of a `ring`, as a share of its side: 0 is a square and 0.5 a circle. It is 0.25 by default. */
  dotRadiusFraction?: number;
  /** The width of a `ring`, or of the outline round a `dot`. It is 1.5 for a ring and 2 for a dot. */
  dotStrokeWidth?: number;
  /** The fill of a dot, or one for each row. The color of its series by default. */
  dotColor?: string | ((point: ChartPoint, row: ChartPointRow) => string);
  /** A pill on the x axis, under the active point, with its x value rolling as it moves. Off by default. */
  showDatePill?: boolean;
  /** `roll` slides in the words and digits that change, and `static` swaps the text. A chart with more than 60 rows is `static`. */
  datePillAnimation?: "roll" | "static";
  /** `solid`, the default, or `glass`, which bends what is behind it. */
  datePillVariant?: "solid" | "glass";
  /** The pill grows and stretches as it moves fast, and settles when it stops. */
  datePillVelocity?: boolean | ChartPillVelocity;
  datePillClassName?: string;
  datePillStyle?: React.CSSProperties;
  /** Draws your own pill, still placed under the crosshair. */
  datePill?: (props: { label: string; index: number; point: Datum }) => React.ReactNode;
  /** A label for each row of the data, for the date pill. */
  dateLabels?: string[];
  /** The spring of the crosshair, the dots and the pill. */
  springConfig?: ChartSpring;
  /** The panel moves with the crosshair, on the same spring. It does so unless `damping` or `boxSpringConfig` is set. */
  matchCrosshair?: boolean;
  /** How much the panel trails the crosshair: from 0, which jumps, to 100, which is loose. */
  damping?: number;
  /** The spring of the panel. */
  boxSpringConfig?: ChartSpring;
  /** The panel fades out when the pointer leaves. On by default; reduced motion skips it. */
  exit?: boolean;
  /** The panel eases to its new size when what it holds changes. Off by default; reduced motion skips it. */
  animateSize?: boolean;
  /** Pixels between the top of the plot and the panel. By default the panel clears the markers when there are any. */
  topOffset?: number;
  /** A class for the panel. */
  className?: string;
  /** Inline styles for the panel. */
  panelStyle?: React.CSSProperties;
  /** The background of the panel. */
  backgroundColor?: string;
  /** The label above the rows, in place of the x value written in full. */
  title?: (point: ChartPoint) => React.ReactNode;
  /** The rows of the panel, in place of one for each series. */
  rows?: (point: ChartPoint) => ChartTooltipRow[];
  /** Replaces the whole panel. */
  content?: (point: ChartPoint) => React.ReactNode;
  /** Drawn under the rows. */
  children?: React.ReactNode;
};

/** The first line of a tooltip panel, for a panel you draw with `content`. */
function ChartTooltipHeader({ className, ...props }: React.ComponentProps<"span">) {
  return <span {...props} className={cn(CHART_FLOAT_TEXT, "font-medium", className)} />;
}

// The title of a note without its last word, and that word. The arrow after the title stays with the last
// word, so when the title wraps the arrow never lands alone on a line.
function titleHead(title: string) {
  const at = title.search(/\S+\s*$/);
  return at > 0 ? title.slice(0, at) : "";
}

function titleTail(title: string) {
  const at = title.search(/\S+\s*$/);
  return (at > 0 ? title.slice(at) : title).trimEnd();
}

// A small arrow after the title of a note, which turns to point toward the end edge in either direction.
function NoteArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className="size-2.5 shrink-0 rtl:-scale-x-100"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h6M6.5 3L9.5 6l-3 3" />
    </svg>
  );
}

/** The least the lit stretch reaches each side of the active point, in pixels, so it shows on dense data. */
const HIGHLIGHT_REACH = 56;

/** The band that is lit round a point: `span` points each side of it, and never less than the reach. */
function highlightBounds(
  xs: readonly number[],
  index: number,
  span: number,
): { x: number; width: number } | null {
  const at = xs[index];
  if (at === undefined) return null;
  const before = xs[Math.max(0, index - span)]!;
  const after = xs[Math.min(xs.length - 1, index + span)]!;
  const half = Math.max(Math.abs(before - at), Math.abs(after - at), HIGHLIGHT_REACH);
  return { x: at - half, width: half * 2 };
}

/**
 * A line drawn again on top and shown only inside a band that springs to the active point, so the lit
 * stretch slides along the line's own curve instead of jumping from point to point. `softness` fades the
 * band in and out, as a share of its width at each end.
 */
function ChartHighlight({
  d,
  stroke,
  strokeWidth,
  height,
  x,
  width,
  softness = 0.25,
  glow,
  slot,
  dasharray,
  tail,
}: {
  d: string;
  stroke: string;
  strokeWidth: number;
  height: number;
  x: number;
  width: number;
  softness?: number;
  glow?: { blur: number; opacity: number; width: number } | null;
  slot: string;
  /** The dash pattern of the line, so a dotted line stays dotted where it is lit. */
  dasharray?: string;
  /** A dashed end of the line, drawn as its own path. */
  tail?: { d: string; dasharray: string } | null;
}) {
  const id = React.useId().replaceAll(":", "");
  const reduced = usePrefersReducedMotion();
  const from = useSpringNumber(x, reduced, SPRING_HIGHLIGHT);
  const size = Math.max(0, useSpringNumber(width, reduced, SPRING_HIGHLIGHT));
  const bleed = glow ? glow.blur * 2 + glow.width : strokeWidth * 2;
  const band = { x: from, y: -bleed, width: size, height: height + bleed * 2 };
  const line = {
    fill: "none",
    stroke,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  return (
    <g data-slot={slot} pointerEvents="none">
      <defs>
        <linearGradient id={`ok-lit-ramp-${id}`}>
          <stop offset={0} style={{ stopColor: "var(--foreground)", stopOpacity: 0 }} />
          <stop offset={softness} style={{ stopColor: "var(--foreground)" }} />
          <stop offset={1 - softness} style={{ stopColor: "var(--foreground)" }} />
          <stop offset={1} style={{ stopColor: "var(--foreground)", stopOpacity: 0 }} />
        </linearGradient>
        <mask
          id={`ok-lit-${id}`}
          style={{ maskType: "alpha" }}
          maskUnits="userSpaceOnUse"
          {...band}
        >
          <rect {...band} fill={`url(#ok-lit-ramp-${id})`} />
        </mask>
      </defs>
      <g mask={`url(#ok-lit-${id})`}>
        {[{ d, dasharray }, ...(tail ? [tail] : [])].map((part, index) => (
          <React.Fragment key={index}>
            {glow ? (
              <path
                {...line}
                d={part.d}
                strokeWidth={glow.width}
                opacity={glow.opacity}
                style={{ filter: `blur(${glow.blur}px)` }}
              />
            ) : null}
            <path {...line} d={part.d} strokeWidth={strokeWidth} strokeDasharray={part.dasharray} />
          </React.Fragment>
        ))}
      </g>
    </g>
  );
}

function TooltipDot({
  x,
  y,
  color,
  variant,
  size,
  haloScale,
  blur,
  haloOpacity,
  radiusFraction,
  strokeWidth,
  spring,
  reduced,
}: {
  x: number;
  y: number;
  color: string;
  variant: "dot" | "ring";
  size: number;
  /** 0 draws no ring round the dot. */
  haloScale: number;
  blur: number;
  haloOpacity: number;
  radiusFraction: number;
  strokeWidth: number | undefined;
  spring: ChartSpring | undefined;
  reduced: boolean;
}) {
  const sx = useSpringNumber(x, reduced, spring);
  const sy = useSpringNumber(y, reduced, spring);
  const corner = size * 2 * Math.max(0, Math.min(0.5, radiusFraction));
  return (
    <g data-slot="chart-dot" style={{ transform: `translate(${sx}px, ${sy}px)` }}>
      {variant === "ring" ? (
        <rect
          x={-size}
          y={-size}
          width={size * 2}
          height={size * 2}
          rx={corner}
          fill="transparent"
          stroke={color}
          strokeWidth={strokeWidth ?? 1.5}
        />
      ) : (
        <>
          {haloScale > 1 && haloOpacity > 0 ? (
            <circle
              r={size * haloScale}
              fill={color}
              opacity={haloOpacity}
              style={blur > 0 ? { filter: `blur(${blur}px)` } : undefined}
            />
          ) : null}
          <circle r={size} fill={color} stroke="var(--background)" strokeWidth={strokeWidth ?? 2} />
        </>
      )}
    </g>
  );
}

/** How much the date pill grows, from the speed it moves at. */
function useSwell(
  x: number,
  velocity: boolean | ChartPillVelocity | undefined,
  reduced: boolean,
): { x: number; y: number } {
  const on = Boolean(velocity) && !reduced;
  const settings = typeof velocity === "object" ? velocity : {};
  const { scale = 0.06, stretch = 0.08, maxVelocity = 1600 } = settings;
  const [speed, setSpeed] = React.useState(0);
  const last = React.useRef({ x, at: 0 });
  React.useEffect(() => {
    if (!on) return;
    const now = performance.now();
    const elapsed = now - last.current.at;
    const moved = Math.abs(x - last.current.x);
    last.current = { x, at: now };
    if (moved > 0 && elapsed > 0 && elapsed < 100) setSpeed((moved / elapsed) * 1000);
    const rest = setTimeout(() => setSpeed(0), 60);
    return () => clearTimeout(rest);
  }, [x, on]);
  const t = on && maxVelocity > 0 ? Math.min(1, speed / maxVelocity) : 0;
  const swell = useSpringNumber(t * (2 - t), reduced, PILL_SWELL);
  return { x: 1 + swell * (scale + stretch), y: 1 + swell * scale };
}

/** The text of the date pill. With `roll`, each word that changes slides in, and so does each digit of a number in it. */
function PillText({ text, roll }: { text: string; roll: boolean }) {
  const reduced = usePrefersReducedMotion();
  if (!roll) return <span>{text}</span>;
  return (
    <span data-slot="chart-roll" className="inline-flex">
      {text.split(/(\s+)/).map((part, index) =>
        /^\s*$/.test(part) ? (
          <span key={index} className="whitespace-pre">
            {part}
          </span>
        ) : /[0-9\u0660-\u0669]/.test(part) ? (
          <RollingText key={index} text={part} />
        ) : (
          <RollCell key={index} char={part} reduced={reduced} />
        ),
      )}
    </span>
  );
}

// The panel eases from its last size to its new one. What it holds is measured at rest, so the place of the
// panel is worked out from the size it is heading for.
function useCardSize(animate: boolean) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  const animates = React.useRef(animate);
  useIsoLayoutEffect(() => {
    animates.current = animate;
  });
  useIsoLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    let natural = { width: 0, height: 0 };
    let running: Animation | null = null;
    const measure = () => {
      if (running) return;
      const next = { width: node.offsetWidth, height: node.offsetHeight };
      if (next.width === natural.width && next.height === natural.height) return;
      const from = natural;
      natural = next;
      setSize(next);
      if (!animates.current || from.width === 0 || typeof node.animate !== "function") return;
      node.style.overflow = "hidden";
      running = node.animate(
        [
          { width: `${from.width}px`, height: `${from.height}px`, minWidth: 0 },
          { width: `${next.width}px`, height: `${next.height}px`, minWidth: 0 },
        ],
        { duration: DURATION_MS.menu, easing: `cubic-bezier(${EASE_OUT.join(",")})` },
      );
      running.onfinish = () => {
        running = null;
        node.style.overflow = "";
        measure();
      };
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      observer.disconnect();
      running?.cancel();
    };
  }, []);
  return [ref, size] as const;
}

const EXIT_MS = 100;
/** How many notes of a point a tooltip lists before it counts the rest. */
const TOOLTIP_NOTES = 2;

/** The crosshair, the dots and the panel that follow the active point, whether it comes from the pointer, a touch or the keyboard. */
function ChartTooltip(props: ChartTooltipProps) {
  const { ready, registerPill, pointAt } = useChart();
  const active = useChartActive();
  const reduced = usePrefersReducedMotion();
  const fades = (props.exit ?? true) && !reduced;
  // The point the panel was last on, which it fades out from after the pointer leaves.
  const [kept, setKept] = React.useState<number | null>(null);
  if (active && kept !== active.index) setKept(active.index);
  const leaving = !active && kept !== null;
  React.useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => setKept(null), fades ? EXIT_MS : 0);
    return () => clearTimeout(timer);
  }, [leaving, fades]);
  const withPill = props.showDatePill === true;
  React.useEffect(() => (withPill ? registerPill() : undefined), [withPill, registerPill]);
  const index = active ? active.index : fades ? kept : null;
  const point = index === null ? null : pointAt(index);
  if (!ready || !point) return null;
  return <TooltipBody point={point} leaving={!active} {...props} />;
}

function TooltipBody({
  point,
  leaving,
  showCrosshair = true,
  showDots = true,
  fadeCrosshair = true,
  indicatorFadeEdges,
  indicatorFadeLength = 25,
  indicatorColor: indicatorColorProp = "var(--chart-indicator-color, var(--border-strong))",
  indicatorEndColor,
  indicatorDasharray,
  indicatorEnd = "plot",
  dotVariant = "dot",
  dotSize = 4,
  dotScale = 1,
  dotHaloScale = 2.25,
  showHalo = true,
  dotHaloBlur = 0,
  dotHaloOpacity = 0.18,
  dotRadiusFraction = 0.25,
  dotStrokeWidth,
  dotColor,
  showDatePill = false,
  datePillAnimation = "roll",
  datePillVariant = "solid",
  datePillVelocity,
  datePillClassName,
  datePillStyle,
  datePill,
  dateLabels,
  springConfig,
  matchCrosshair = false,
  damping,
  boxSpringConfig,
  animateSize = false,
  topOffset,
  className,
  panelStyle,
  backgroundColor,
  title,
  rows: rowsOf,
  content,
  children,
}: ChartTooltipProps & { point: ChartPoint; leaving: boolean }) {
  const { data, width, height, innerHeight, innerWidth, inline, box, margin, rtl, noted } =
    useChart();
  const { formatValue } = useChart();
  const messages = useMessages();
  const reduced = usePrefersReducedMotion();
  // The card wraps its text, so its size is only known once it is drawn: it is measured, and the card is
  // kept inside the chart, on the side of the crosshair it fits, whatever it holds.
  const [cardRef, cardSize] = useCardSize(animateSize && !reduced && damping !== 0);
  const cardHeight = cardSize.height;
  const cardWidth = cardSize.width;
  const fadeId = React.useId();
  const indicatorColor =
    typeof indicatorColorProp === "function" ? indicatorColorProp(point) : indicatorColorProp;
  const edges = indicatorFadeEdges ?? (fadeCrosshair && !indicatorDasharray ? "both" : "none");
  const fade = Math.min(50, Math.max(0, indicatorFadeLength)) / 100;
  // A series has one dot, and each edge of a range that is not a series of its own has one too.
  const dots = point.rows.filter((row) => row.y !== null && row.kind !== "bar");
  const taken = new Set(dots.map((row) => row.key));
  for (const row of point.rows) {
    for (const edge of row.edges ?? []) {
      if (taken.has(edge.dataKey)) continue;
      taken.add(edge.dataKey);
      dots.push({ ...row, key: edge.dataKey, y: edge.y });
    }
  }
  const lowest = dots.reduce((most, row) => Math.max(most, row.y ?? 0), 0);
  const stop = indicatorEnd === "point" && dots.length > 0 ? lowest : innerHeight;
  const x = useSpringNumber(point.x, reduced, springConfig);
  const bottom = useSpringNumber(stop, reduced, springConfig);
  // The panel follows the crosshair on its spring, unless it is asked to trail it.
  const trails = !matchCrosshair && damping !== undefined;
  const boxSpring =
    boxSpringConfig ?? (trails && damping > 0 ? trailingSpring(damping) : springConfig);
  const jumps = reduced || (trails && damping === 0 && !boxSpringConfig);
  const boxX = useSpringNumber(point.x, jumps, boxSpring);
  const pillAnchor = inline(x);
  const anchor = inline(boxX);
  const edge = pillAnchor - margin.start;
  const pillAlign = edge < PILL_HALF ? "start" : edge > innerWidth - PILL_HALF ? "end" : "center";
  const pointInline = inline(point.x);
  const pastMiddle = (pointInline - margin.start) / Math.max(1, innerWidth) > 0.5;
  const fitsEnd = pointInline + 12 + cardWidth <= width;
  const fitsStart = pointInline - 12 - cardWidth >= 0;
  const nearEnd =
    cardWidth > 0 ? (pastMiddle ? fitsStart || !fitsEnd : !fitsEnd && fitsStart) : pastMiddle;
  // The panel sits beside the point and slides across it, by its own width, when the point passes the middle.
  const side = useSpringNumber(nearEnd ? 1 : 0, reduced, boxSpring);
  const sign = rtl ? -1 : 1;
  const wantedTop = box.y + 4 + (topOffset ?? (noted ? NOTED_ROOM : 0));
  const top = Math.max(0, Math.min(wantedTop, height - cardHeight - 4));
  // Where the card starts along the inline axis, and how far to move it so it stays within the chart.
  const cardStart = anchor + 12 - side * (24 + cardWidth);
  const keep =
    cardWidth > 0
      ? Math.min(Math.max(cardStart, 0), Math.max(0, width - cardWidth)) - cardStart
      : 0;
  const rows: ChartTooltipRow[] = rowsOf
    ? rowsOf(point)
    : point.rows
        .filter((row) => row.value !== null)
        .map((row) => ({ key: row.key, color: row.color, label: row.label, value: row.text }));
  const headline = title ? title(point) : point.label;
  const colorOfDot = (row: ChartPointRow, index: number) =>
    (rowsOf ? rows[index]?.color : undefined) ??
    (typeof dotColor === "function" ? dotColor(point, row) : dotColor) ??
    row.color;
  const pillText = dateLabels?.[point.index] ?? point.label;
  const swell = useSwell(x, datePillVelocity, reduced || data.length > 60);
  const PillSurface = datePillVariant === "glass" ? ChartGlass : "span";
  return (
    <>
      <ChartPortal slot="overlay">
        <g aria-hidden="true" data-slot="chart-crosshair" pointerEvents="none">
          {showCrosshair && !leaving ? (
            <g style={{ transform: `translateX(${x}px)` }}>
              <defs>
                <linearGradient
                  id={fadeId}
                  gradientUnits="userSpaceOnUse"
                  x1={0}
                  x2={0}
                  y1={0}
                  y2={Math.max(1, bottom)}
                >
                  <stop
                    offset={0}
                    style={{
                      stopColor: indicatorColor,
                      stopOpacity: edges === "both" || edges === "top" ? 0 : 1,
                    }}
                  />
                  {edges === "both" || edges === "top" ? (
                    <stop offset={fade} style={{ stopColor: indicatorColor }} />
                  ) : null}
                  {edges === "both" || edges === "bottom" ? (
                    <stop
                      offset={1 - fade}
                      style={{ stopColor: indicatorEndColor ?? indicatorColor }}
                    />
                  ) : null}
                  <stop
                    offset={1}
                    style={{
                      stopColor: indicatorEndColor ?? indicatorColor,
                      stopOpacity: edges === "both" || edges === "bottom" ? 0 : 1,
                    }}
                  />
                </linearGradient>
              </defs>
              <line
                x1={0}
                x2={0}
                y1={0}
                y2={Math.max(1, bottom)}
                stroke={`url(#${fadeId})`}
                strokeWidth={1}
                strokeDasharray={indicatorDasharray}
              />
            </g>
          ) : null}
          {showDots && !leaving
            ? dots.map((row, index) => (
                <TooltipDot
                  key={row.key}
                  x={point.x}
                  y={row.y ?? 0}
                  color={colorOfDot(row, index)}
                  variant={dotVariant}
                  size={dotSize * dotScale}
                  haloScale={showHalo ? dotHaloScale : 0}
                  blur={dotHaloBlur}
                  haloOpacity={dotHaloOpacity}
                  radiusFraction={dotRadiusFraction}
                  strokeWidth={dotStrokeWidth}
                  spring={springConfig}
                  reduced={reduced}
                />
              ))
            : null}
        </g>
      </ChartPortal>
      <ChartPortal slot="html">
        <span
          aria-hidden="true"
          data-slot="chart-tooltip"
          className="absolute z-(--ok-z-float) flex w-max motion-reduce:transition-none"
          style={{
            insetInlineStart: anchor,
            top,
            transform: `translateX(calc(${sign * (12 - 24 * side + keep)}px - ${sign * side * 100}%))`,
            opacity: leaving ? 0 : 1,
            transition: `opacity ${EXIT_MS}ms var(--ok-ease-out)`,
          }}
        >
          {content ? (
            <span ref={cardRef} className="flex w-max">
              {content(point)}
            </span>
          ) : (
            <span
              ref={cardRef}
              className={cn(
                CHART_FLOAT,
                "flex w-max min-w-40 flex-col gap-2 px-3 py-2 text-xs",
                className,
              )}
              style={{
                maxWidth: `min(24rem, calc(100vw - 2rem), ${width}px)`,
                backgroundColor,
                ...panelStyle,
              }}
            >
              <ChartTooltipHeader>{headline}</ChartTooltipHeader>
              {rows.length > 0 ? <span className="-mx-3 h-px bg-(--ok-fill-2)" /> : null}
              {rows.map((row) => (
                <span key={row.key ?? row.label} className="flex items-center gap-2">
                  <span
                    className="size-2 shrink-0 rounded-(--ok-radius-badge)"
                    style={{ backgroundColor: row.color }}
                  />
                  <span
                    className={cn(
                      CHART_FLOAT_TEXT,
                      "text-(color:--chart-tooltip-muted,var(--muted-foreground))",
                    )}
                  >
                    {row.label}
                  </span>
                  <RollingText
                    text={typeof row.value === "number" ? formatValue(row.value) : row.value}
                    className={cn(CHART_FLOAT_VALUE, "ms-auto ps-3 font-medium tabular-nums")}
                  />
                </span>
              ))}
              {point.notes.length > 0 ? <span className="-mx-3 h-px bg-(--ok-fill-2)" /> : null}
              {point.notes.slice(0, TOOLTIP_NOTES).map((note, index) => (
                <span key={index} className="flex items-start gap-2">
                  {note.icon ? <span className="mt-px shrink-0">{note.icon}</span> : null}
                  {note.content ? (
                    <span className="min-w-0">{note.content}</span>
                  ) : (
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className={cn(CHART_FLOAT_TEXT, "font-medium")}>
                        {titleHead(note.title)}
                        <span
                          data-slot="chart-note-title-end"
                          className="inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          {titleTail(note.title)}
                          <NoteArrow />
                        </span>
                      </span>
                      {note.description ? (
                        <span
                          className={cn(
                            CHART_FLOAT_TEXT,
                            "text-(color:--chart-tooltip-muted,var(--muted-foreground))",
                          )}
                        >
                          {note.description}
                        </span>
                      ) : null}
                    </span>
                  )}
                </span>
              ))}
              {point.notes.length > TOOLTIP_NOTES ? (
                <span
                  className={cn(
                    CHART_FLOAT_TEXT,
                    "text-(color:--chart-tooltip-muted,var(--muted-foreground))",
                  )}
                >
                  {messages.chartMoreNotes(point.notes.length - TOOLTIP_NOTES)}
                </span>
              ) : null}
              {children}
            </span>
          )}
        </span>
        {showDatePill ? (
          <ChartAnchor
            inline={pillAnchor}
            top={box.y + innerHeight + 4}
            align={pillAlign}
            className="z-(--ok-z-float)"
          >
            <span
              data-slot="chart-date-pill"
              className="pointer-events-none z-(--ok-z-float) motion-reduce:transition-none"
              style={{
                opacity: leaving ? 0 : 1,
                transition: `opacity ${EXIT_MS}ms var(--ok-ease-out)`,
                transform: datePillVelocity ? `scale(${swell.x}, ${swell.y})` : undefined,
              }}
            >
              {datePill ? (
                datePill({ label: pillText, index: point.index, point: point.datum })
              ) : (
                <PillSurface
                  className={cn(
                    datePillVariant === "glass" ? CHART_GLASS_CLASS : CHART_CHIP,
                    CHART_TICK,
                    CHART_CHIP_BOX,
                    datePillClassName,
                  )}
                  style={datePillStyle}
                >
                  <PillText
                    text={pillText}
                    roll={datePillAnimation === "roll" && data.length <= 60}
                  />
                </PillSurface>
              )}
            </span>
          </ChartAnchor>
        ) : null}
      </ChartPortal>
    </>
  );
}

// --- Legend ----------------------------------------------------------------------------------------

type LegendProps = {
  /** Above the plot or below it. Below by default. */
  position?: "top" | "bottom";
  className?: string;
};

const XS = controlSize("xs");

/** One toggle for each series: pressed while the series is shown. Pointing at one brings its series forward. */
function Legend({ position = "bottom", className }: LegendProps) {
  const { allSeries, hiddenKeys, toggleSeries, store } = useChart();
  const messages = useMessages();
  if (allSeries.length === 0) return null;
  return (
    <ChartPortal slot={position === "top" ? "legend-top" : "legend-bottom"}>
      <div
        role="group"
        aria-label={messages.chartLegendLabel}
        data-slot="chart-legend"
        className={cn("flex flex-wrap items-center justify-center gap-x-1 gap-y-1", className)}
      >
        {allSeries.map((entry) => {
          const shown = !hiddenKeys.has(entry.dataKey);
          return (
            <TogglePrimitive
              key={entry.dataKey}
              pressed={shown}
              onPressedChange={(next) => toggleSeries(entry.dataKey, next)}
              onPointerEnter={() => store.set({ focusKey: entry.dataKey })}
              onPointerLeave={() => store.set({ focusKey: null })}
              onFocus={() => store.set({ focusKey: entry.dataKey })}
              onBlur={() => store.set({ focusKey: null })}
              className={cn(
                // A control of the `xs` size of the ladder (its height, padding and gap), in the 2xs type
                // step; the fill is a step of the fill scale, washed by hover and press.
                "ok-focus-ring ok-hover ok-press inline-flex cursor-pointer items-center rounded-(--ok-radius-control) text-foreground outline-transparent",
                XS.height,
                XS.px,
                XS.gap,
                CHART_TICK,
                "transition-[opacity,background-color] duration-(--ok-dur-hover) motion-reduce:transition-none",
                shown ? "bg-(--ok-fill-1)" : "opacity-(--ok-disabled-opacity)",
              )}
            >
              <span
                aria-hidden="true"
                className="block h-0.5 w-3 shrink-0 rounded-(--ok-radius-badge)"
                style={{ backgroundColor: entry.color }}
              />
              <span className={cn(!shown && "line-through")}>{entry.label}</span>
            </TogglePrimitive>
          );
        })}
      </div>
    </ChartPortal>
  );
}

export {
  Chart,
  ChartAnchor,
  ChartPortal,
  ChartTooltip,
  ChartTooltipHeader,
  Grid,
  Legend,
  RollingText,
  XAxis,
  YAxis,
  useActivePoint,
  useChart,
  useChartActive,
  useChartExtent,
  useChartFocusKey,
  useChartPointer,
  useChartSelection,
  useSeries,
  useXTicks,
  ChartHighlight,
  highlightBounds,
};
export type {
  ActivePoint,
  ChartAxisTint,
  ChartContextValue,
  ChartLabelCount,
  ChartNote,
  ChartPoint,
  ChartPointRow,
  ChartProps,
  ChartRange,
  ChartSelection,
  ChartSeries,
  ChartSlot,
  ChartTooltipProps,
  ChartTooltipRow,
  ChartPillVelocity,
  GridProps,
  LegendProps,
  Plotted,
  SeriesInput,
  SeriesKind,
  XAxisProps,
  YAxisProps,
  XTick,
};
