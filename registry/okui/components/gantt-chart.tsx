// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  animate,
  domAnimation,
  LazyMotion,
  MotionConfig,
  type MotionValue,
  type Transition,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import {
  GanttContext,
  type GanttContextValue,
  type GanttFocus,
  GanttFocusContext,
  type GanttHover,
  GanttHoverContext,
  type GanttRegions,
  useGantt,
  useGanttFocus,
  useGanttHover,
} from "@/components/okui/gantt-chart-context";
import { type GanttConfig, GanttPatternDef, ganttKind } from "@/components/okui/gantt-chart-fill";
import { useGanttPan } from "@/hooks/okui/use-gantt-pan";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import type { DirProp, Direction } from "@/lib/okui/chart-core";
import {
  GANTT_SCALE_NAMES,
  GANTT_SCALES,
  type GanttKeys,
  type GanttRowLayout,
  type GanttRowWindow,
  type GanttScaleName,
  type GanttSelection,
  ganttAddDays,
  ganttDataExtent,
  ganttDayOffset,
  ganttFormatters,
  ganttHorizon,
  ganttHoverAt,
  ganttLayoutRow,
  ganttPanBounds,
  ganttPinchView,
  ganttScaleViewport,
  ganttStartOfDay,
  normalizeGanttRows,
  toValidDate,
} from "@/lib/okui/gantt-chart-core";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// A Gantt chart: rows of dated bars on a time axis. The root owns the data and the visible range, and
// the parts read them: `GanttLabels`, `GanttAxis`, `GanttToday`, `GanttGrid`, `GanttBars`,
// `GanttDependencies`, `GanttTooltip` and the others. Time runs from the start edge to the end edge of
// the page, so in an Arabic page the past is at the right.

/** The Today reveal: the chip morph and the past sliding in, one gesture. */
const GANTT_VIEWPORT_TRANSITION = {
  duration: 0.45,
  ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
};

/**
 * The week and month zoom: quicker, with a strong ease-out, so the new scale lands almost at once and
 * settles (the curve of the toggle's sliding pill).
 */
const GANTT_ZOOM_TRANSITION = {
  duration: 0.3,
  ease: [0.23, 1, 0.32, 1] as [number, number, number, number],
};

const GANTT_HEADER_HEIGHT = 64;
/** How long the intro owns `enter` (longest stagger, wipe and progress sweep). */
const INTRO_MS = 2600;
/** Panning may run this many days past the first and last bar. */
const PAN_PAD_DAYS = 7;
/** Pinch zoom limits: about a week in, about six months out. */
const PINCH_MIN_DAYS = 7;
const PINCH_MAX_DAYS = 180;
const GANTT_FOOTER_HEIGHT = 40;
/** Rows PageUp and PageDown move by. */
const PAGE_ROWS = 10;

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** Where a part renders. Parts declare it with a static `ganttSlot`. */
type GanttSlot = "toolbar" | "labels" | "header" | "axis-top" | "axis-bottom" | "body";

interface SlottedType {
  ganttSlot?: GanttSlot | ((props: Record<string, unknown>) => GanttSlot);
}

function slotOf(child: React.ReactElement): GanttSlot {
  const slot = (child.type as SlottedType).ganttSlot;
  if (typeof slot === "function") return slot(child.props as Record<string, unknown>);
  return slot ?? "body";
}

const EMPTY_CONFIG: GanttConfig = {};

const subscribeNever = () => () => undefined;
/** Local midnight as a number: stable for a whole day (a valid snapshot). */
const localDayTime = () => ganttStartOfDay(new Date()).getTime();
const serverDayTime = () => null;

/**
 * The chart's local day. Without a `today` prop the server has no clock it can agree on with the
 * browser, so `ready` stays false until the local day is known. A `today` prop renders on the server.
 */
function useChartToday(todayProp: Date | string | number | undefined) {
  const clientDay = React.useSyncExternalStore(subscribeNever, localDayTime, serverDayTime);
  const propTime = todayProp === undefined ? null : (toValidDate(todayProp)?.getTime() ?? null);
  const todayTime = propTime ?? clientDay;
  const today = React.useMemo(() => ganttStartOfDay(new Date(todayTime ?? 0)), [todayTime]);
  return { today, ready: todayTime !== null };
}

/** Whether a Today chip is among the children: the top axis leaves room for it. */
function hasTodayChip(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some(
    (c) =>
      React.isValidElement(c) && (c.type as { displayName?: string }).displayName === "GanttToday",
  );
}

/** Slots plus the layout flags the root derives from them. */
function slotLayout(children: React.ReactNode) {
  const slots: Record<GanttSlot, React.ReactElement[]> = {
    toolbar: [],
    labels: [],
    header: [],
    "axis-top": [],
    "axis-bottom": [],
    body: [],
  };
  for (const child of React.Children.toArray(children)) {
    if (React.isValidElement(child)) slots[slotOf(child)].push(child);
  }
  const labelsEl = slots.labels[0] as
    | React.ReactElement<{ title?: React.ReactNode; width?: number }>
    | undefined;
  return {
    slots,
    labelsEl,
    labelWidth: labelsEl ? (labelsEl.props.width ?? 232) : 0,
    hasHeader: slots.header.length > 0 || slots["axis-top"].length > 0,
    hasFooter: slots["axis-bottom"].length > 0,
  };
}

/** The direction time runs in: the `dir` prop, or the direction the page gives the chart. */
function useChartDirection(
  ref: React.RefObject<HTMLElement | null>,
  dir: DirProp,
  ready: boolean,
): Direction {
  const [auto, setAuto] = React.useState<Direction>("ltr");
  useIsoLayoutEffect(() => {
    if (dir !== "auto" || !ref.current) return;
    const read = () => {
      const node = ref.current;
      if (node) setAuto(getComputedStyle(node).direction === "rtl" ? "rtl" : "ltr");
    };
    read();
    // The page may change its direction without the chart being drawn again.
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["dir"],
      subtree: true,
    });
    return () => observer.disconnect();
  }, [dir, ready]);
  return dir === "auto" ? auto : dir;
}

/**
 * The hovered row and day. The pointer lives in a ref and React state only changes when the hovered
 * cell does, so moving inside a day does not draw the chart again. During a zoom under a resting
 * pointer the day under it and the crosshair both move, so it re-syncs every frame.
 */
function useHoverCell({
  plotRef,
  rtl,
  plotWidth,
  rowCount,
  rowHeight,
  t0,
  t1,
  following,
}: {
  plotRef: React.RefObject<HTMLDivElement | null>;
  rtl: boolean;
  plotWidth: number;
  rowCount: number;
  rowHeight: number;
  t0: MotionValue<number>;
  t1: MotionValue<number>;
  /** The keyboard is on a bar: draw again on every frame of the view, so what follows it moves. */
  following: boolean;
}) {
  const pointerRef = React.useRef<{ x: number; y: number } | null>(null);
  const [cell, setCell] = React.useState<{ row: number; day: number } | null>(null);
  const [, rerender] = React.useReducer((n: number) => n + 1, 0);
  const plotWidthRef = React.useRef(0);
  useIsoLayoutEffect(() => {
    plotWidthRef.current = plotWidth;
  });

  const syncCell = React.useCallback(() => {
    const pointer = pointerRef.current;
    const width = plotWidthRef.current;
    if (!pointer || width <= 0 || rowCount === 0) {
      setCell(null);
      return;
    }
    const next = ganttHoverAt(pointer, t0.get(), t1.get(), width, rowHeight, rowCount);
    setCell((prev) =>
      prev && prev.row === next.row && prev.day === next.day
        ? prev
        : { row: next.row, day: next.day },
    );
  }, [rowCount, rowHeight, t0, t1]);

  const onViewportFrame = () => {
    if (pointerRef.current) {
      syncCell();
      rerender();
    } else if (following) {
      rerender();
    }
  };
  useMotionValueEvent(t0, "change", onViewportFrame);
  useMotionValueEvent(t1, "change", onViewportFrame);

  const onPointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = plotRef.current?.getBoundingClientRect();
      if (rect) {
        pointerRef.current = {
          x: rtl ? rect.right - e.clientX : e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
        syncCell();
      }
    },
    [plotRef, rtl, syncCell],
  );
  const onPointerLeave = React.useCallback(() => {
    pointerRef.current = null;
    setCell(null);
  }, []);

  const x = cell ? ((cell.day + 0.5 - t0.get()) / (t1.get() - t0.get())) * plotWidth : 0;
  const hover = React.useMemo<GanttHover | null>(
    () => (cell ? { row: cell.row, day: cell.day, x } : null),
    [cell, x],
  );
  return { hover, onPointerMove, onPointerLeave };
}

function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((value: T) => void) | undefined,
): [T, (next: T) => void] {
  const [internal, setInternal] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : internal;
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [current, set];
}

/**
 * A click selects the segment under the pointer (empty plot clears). It hit-tests from the event
 * itself, so a tap works without a hover first. Escape clears the selection.
 */
function useSelectAtPointer({
  enabled,
  rtl,
  plotRef,
  rows,
  rowHeight,
  t0,
  t1,
  selected,
  setSelected,
}: {
  enabled: boolean;
  rtl: boolean;
  plotRef: React.RefObject<HTMLDivElement | null>;
  rows: GanttRowLayout[];
  rowHeight: number;
  t0: MotionValue<number>;
  t1: MotionValue<number>;
  selected: GanttSelection | null;
  setSelected: (selection: GanttSelection | null) => void;
}) {
  React.useEffect(() => {
    if (!(enabled && selected)) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, selected, setSelected]);

  return React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = plotRef.current?.getBoundingClientRect();
      if (!(enabled && rect) || rows.length === 0) return;
      const cell = ganttHoverAt(
        {
          x: rtl ? rect.right - e.clientX : e.clientX - rect.left,
          y: e.clientY - rect.top,
        },
        t0.get(),
        t1.get(),
        rect.width,
        rowHeight,
        rows.length,
      );
      const layout = rows[cell.row];
      const segment =
        layout?.segments.findIndex(
          (seg) => cell.day >= seg.from && cell.day < (seg.to ?? Number.POSITIVE_INFINITY),
        ) ?? -1;
      setSelected(layout && segment >= 0 ? { rowId: layout.row.id, segment } : null);
    },
    [enabled, rtl, plotRef, rows, rowHeight, t0, t1, setSelected],
  );
}

/** The full height of the chart: header, rows (capped) and footer. */
function chartHeight({
  rowsHeight,
  bodyHeight,
  hasHeader,
  hasFooter,
}: {
  rowsHeight: number;
  bodyHeight: number | undefined;
  hasHeader: boolean;
  hasFooter: boolean;
}) {
  return (
    Math.min(rowsHeight, bodyHeight ?? Number.POSITIVE_INFINITY) +
    (hasHeader ? GANTT_HEADER_HEIGHT : 0) +
    (hasFooter ? GANTT_FOOTER_HEIGHT : 0)
  );
}

/** Labels and plot share one body, which scrolls when `bodyHeight` is set. */
function GanttBody({
  bodyHeight,
  scrollbar,
  columns,
  gridRow,
  labels,
  plotCol,
  plotHeight,
  plotRef,
  scrollRef,
  plotTopRef,
  onPointerLeave,
  pannable,
  plotProps,
  children,
}: {
  bodyHeight: number | undefined;
  scrollbar?: boolean;
  columns: string;
  gridRow: number;
  labels: React.ReactElement | undefined;
  plotCol: number;
  plotHeight: number;
  plotRef: React.RefObject<HTMLDivElement | null>;
  scrollRef: (el: HTMLDivElement | null) => void;
  plotTopRef: (el: HTMLDivElement | null) => void;
  onPointerLeave: () => void;
  pannable: boolean;
  plotProps: React.HTMLAttributes<HTMLDivElement>;
  children: React.ReactNode;
}) {
  const scrolls = bodyHeight !== undefined;
  return (
    <div
      className={cn(
        "grid",
        scrolls && "overflow-y-auto overscroll-contain [scrollbar-gutter:stable]",
        scrolls && scrollbar && "ok-scrollbar",
      )}
      data-gantt-body={scrolls ? "" : undefined}
      data-slot="gantt-chart-body"
      // Scrolling moves rows under a resting pointer: drop the stale hover.
      onScroll={scrolls ? onPointerLeave : undefined}
      ref={scrolls ? scrollRef : undefined}
      style={{
        gridRow,
        gridColumn: "1 / -1",
        gridTemplateColumns: columns,
        maxHeight: bodyHeight,
      }}
    >
      {labels ? (
        <div className="border-e border-border" style={{ gridColumn: 1 }}>
          {labels}
        </div>
      ) : null}
      <div
        // Pannable: sideways touch drags pan, up and down ones scroll the page.
        {...plotProps}
        className={cn(
          "ok-focus-ring group/gantt-plot relative overflow-hidden outline-transparent focus-visible:-outline-offset-2",
          pannable && "touch-pan-y",
        )}
        data-slot="gantt-chart-plot"
        ref={plotRef}
        style={{ gridColumn: plotCol, height: plotHeight }}
      >
        {children}
        {/* Above every part (bars included): interactive handles portal here. */}
        <div className="pointer-events-none absolute inset-0 z-20" ref={plotTopRef} />
      </div>
    </div>
  );
}

/**
 * `enter` is true while the intro plays, so only rows on screen at mount animate; rows that mount
 * later (virtualized rows scrolled in) just appear.
 */
function useIntroWindow(animateIntro: boolean) {
  const [enter, setEnter] = React.useState(animateIntro);
  React.useEffect(() => {
    if (!enter) return;
    const id = setTimeout(() => setEnter(false), INTRO_MS);
    return () => clearTimeout(id);
  }, [enter]);
  return enter;
}

/** `rowWindow` clamped to the data, and the rows inside it. */
function useRowWindow(rows: GanttRowLayout[], requested: GanttRowWindow | undefined) {
  const start = Math.max(0, Math.min(rows.length, requested?.start ?? 0));
  const end = Math.max(start, Math.min(rows.length, requested?.end ?? rows.length));
  const rowWindow = React.useMemo<GanttRowWindow>(() => ({ start, end }), [start, end]);
  const visibleRows = React.useMemo(() => rows.slice(start, end), [rows, start, end]);
  return { rowWindow, visibleRows };
}

/** The portal targets (header, footer, overlay) and the scrolling body. */
function useGanttRegions(bodyRef: React.Ref<HTMLDivElement> | undefined) {
  const [regions, setRegions] = React.useState<GanttRegions>({
    header: null,
    footer: null,
    overlay: null,
    body: null,
    plotTop: null,
  });
  const plotTopRef = React.useCallback(
    (el: HTMLDivElement | null) => setRegions((r) => ({ ...r, plotTop: el })),
    [],
  );
  const headerRef = React.useCallback(
    (el: HTMLDivElement | null) => setRegions((r) => ({ ...r, header: el })),
    [],
  );
  const footerRef = React.useCallback(
    (el: HTMLDivElement | null) => setRegions((r) => ({ ...r, footer: el })),
    [],
  );
  const overlayRef = React.useCallback(
    (el: HTMLDivElement | null) => setRegions((r) => ({ ...r, overlay: el })),
    [],
  );
  const bodyRefLatest = React.useRef(bodyRef);
  useIsoLayoutEffect(() => {
    bodyRefLatest.current = bodyRef;
  });
  const scrollRef = React.useCallback((el: HTMLDivElement | null) => {
    setRegions((r) => ({ ...r, body: el }));
    const outer = bodyRefLatest.current;
    if (typeof outer === "function") outer(el);
    else if (outer) outer.current = el;
  }, []);
  return { regions, headerRef, footerRef, overlayRef, scrollRef, plotTopRef };
}

/** The longest reveal (a month) plus the widest scale: days kept around the view. */
function horizonBuffer(scales: GanttScaleName[]) {
  return Math.max(...scales.map((n) => GANTT_SCALES[n].spanDays)) + 31;
}

/** The range in view for a scale and a reveal, in days from today. */
function viewTarget(today: Date, scale: GanttScaleName, revealed: boolean) {
  const view = ganttScaleViewport(GANTT_SCALES[scale], today, revealed);
  return {
    t0: ganttDayOffset(today, view.start),
    t1: ganttDayOffset(today, view.end),
    reveal: revealed ? 1 : 0,
  };
}

/**
 * The visible range: `base` (the scale and the Today reveal, animated) plus `pan` (days, set by
 * trackpad and drag). `horizon` is the rendered day range around it, re-snapped as the view moves.
 */
function useGanttViewport({
  rows,
  scales,
  scale,
  revealed,
  today,
  reduceMotion,
}: {
  rows: GanttRowLayout[];
  scales: GanttScaleName[];
  scale: GanttScaleName;
  revealed: boolean;
  today: Date;
  reduceMotion: boolean;
}) {
  const initial = viewTarget(today, scale, revealed);
  const b0 = useMotionValue(initial.t0);
  const b1 = useMotionValue(initial.t1);
  const reveal = useMotionValue(initial.reveal);
  const pan = useMotionValue(0);
  // Pinch zoom: the base range scaled about its middle (1 = the scale's view).
  const zoom = useMotionValue(1);
  const t0 = useTransform(() => {
    const mid = (b0.get() + b1.get()) / 2;
    return mid + (b0.get() - mid) * zoom.get() + pan.get();
  });
  const t1 = useTransform(() => {
    const mid = (b0.get() + b1.get()) / 2;
    return mid + (b1.get() - mid) * zoom.get() + pan.get();
  });

  // Animate view changes; jump when "today" itself changes (the first client render without a
  // `today` prop, or a new prop): that is not a transition.
  const lastToday = React.useRef(today.getTime());
  const lastScale = React.useRef(scale);
  const lastRevealed = React.useRef(revealed);
  React.useEffect(() => {
    const zooming = lastScale.current !== scale;
    const revealing = lastRevealed.current !== revealed;
    lastScale.current = scale;
    lastRevealed.current = revealed;
    const next = viewTarget(today, scale, revealed);
    if (lastToday.current !== today.getTime()) {
      lastToday.current = today.getTime();
      b0.jump(next.t0);
      b1.jump(next.t1);
      reveal.jump(next.reveal);
      pan.jump(0);
      zoom.jump(1);
      return;
    }
    let transition: Transition = zooming ? GANTT_ZOOM_TRANSITION : GANTT_VIEWPORT_TRANSITION;
    if (reduceMotion) transition = { duration: 0 };
    const controls = [
      animate(b0, next.t0, transition),
      animate(b1, next.t1, transition),
      animate(reveal, next.reveal, transition),
      // Picking a scale replaces any pinch zoom; a reveal starts from today's view (no pan, no
      // pinch), so it shows exactly the past.
      ...(zooming || revealing ? [animate(zoom, 1, transition)] : []),
      ...(revealing ? [animate(pan, 0, transition)] : []),
    ];
    return () => {
      for (const c of controls) c.stop();
    };
  }, [scale, revealed, today, reduceMotion, b0, b1, reveal, pan, zoom]);

  // The rendered range is snapped, so it only changes every couple of weeks.
  const buffer = horizonBuffer(scales);
  const [horizon, setHorizon] = React.useState(() => ganttHorizon(initial.t0, initial.t1, buffer));
  const syncHorizon = () => {
    const next = ganttHorizon(t0.get(), t1.get(), buffer);
    setHorizon((prev) => (prev.start === next.start && prev.end === next.end ? prev : next));
  };
  useMotionValueEvent(t0, "change", syncHorizon);
  useMotionValueEvent(t1, "change", syncHorizon);

  // Which side today is on once it is out of view (it drives the Today chip).
  const [panDirection, setPanDirection] = React.useState<-1 | 0 | 1>(0);
  const syncPanDirection = () => {
    let side: -1 | 0 | 1 = 0;
    if (t0.get() > 0.25) side = 1;
    else if (t1.get() < 0.75) side = -1;
    setPanDirection(side);
  };
  useMotionValueEvent(t0, "change", syncPanDirection);
  useMotionValueEvent(t1, "change", syncPanDirection);

  const extent = React.useMemo(
    () => ganttDataExtent(rows, GANTT_SCALES[scale].spanDays),
    [rows, scale],
  );
  // The bounds for the current (zoomed) view without its pan.
  const panBounds = React.useCallback(
    () => ganttPanBounds(extent, t0.get() - pan.get(), t1.get() - pan.get(), PAN_PAD_DAYS),
    [extent, t0, t1, pan],
  );
  const zoomAt = React.useCallback(
    (factor: number, anchor: number) => {
      const next = ganttPinchView({
        b0: b0.get(),
        b1: b1.get(),
        t0: t0.get(),
        t1: t1.get(),
        factor,
        anchor,
        minSpan: PINCH_MIN_DAYS,
        maxSpan: PINCH_MAX_DAYS,
      });
      zoom.set(next.zoom);
      pan.set(next.pan);
      const { min, max } = panBounds();
      pan.set(Math.min(max, Math.max(min, pan.get())));
    },
    [b0, b1, t0, t1, zoom, pan, panBounds],
  );
  // Panned or pinched away from the scale's view of today.
  const [viewAdjusted, setViewAdjusted] = React.useState(false);
  const syncAdjusted = () =>
    setViewAdjusted(Math.abs(pan.get()) >= 0.25 || Math.abs(zoom.get() - 1) >= 0.01);
  useMotionValueEvent(pan, "change", syncAdjusted);
  useMotionValueEvent(zoom, "change", syncAdjusted);
  /** Glide back to the scale's view of today: no pan, no pinch zoom. */
  const resetPan = React.useCallback(() => {
    const transition = reduceMotion ? { duration: 0 } : GANTT_VIEWPORT_TRANSITION;
    animate(pan, 0, transition);
    animate(zoom, 1, transition);
  }, [pan, zoom, reduceMotion]);

  return {
    t0,
    t1,
    reveal,
    pan,
    horizon,
    panDirection,
    resetPan,
    viewAdjusted,
    panBounds,
    zoomAt,
  };
}

/** The day of a focused bar that is inside the view, for the tooltip and the crosshair. */
function focusDay(from: number, to: number, t0: number, t1: number): number {
  const first = Math.max(from, Math.ceil(t0 - 0.001));
  return Math.min(first, Math.min(to, Math.ceil(t1)) - 1);
}

type GanttChartProps<T extends Record<string, unknown>> = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children" | "dir"
> &
  GanttKeys & {
    data: readonly T[];
    /** Segment `kind` to look (fill, gradient, pattern, stroke, label). */
    config?: GanttConfig;
    /** The chart's "today". Now by default. Pass a fixed date to draw on the server. */
    today?: Date | string | number;
    /** The zoom preset, controlled. */
    scale?: GanttScaleName;
    /** The first zoom preset. "month" by default. */
    defaultScale?: GanttScaleName;
    onScaleChange?: (scale: GanttScaleName) => void;
    /** The scales `GanttScaleToggle` offers. All by default. */
    scales?: GanttScaleName[];
    /** The Today reveal (previous week or month shown), controlled. */
    revealed?: boolean;
    /** The first reveal. False by default. */
    defaultRevealed?: boolean;
    onRevealedChange?: (revealed: boolean) => void;
    /** The row height in px. 44 by default. */
    rowHeight?: number;
    /** The bar height in px. 20 by default. */
    barHeight?: number;
    /** Dim every segment except this kind (for a legend hover). */
    highlightedKind?: string | null;
    /** The selected bar, controlled: `{ rowId, segment }`. Clicking a bar selects it. */
    selected?: GanttSelection | null;
    /** The first selection. None by default. */
    defaultSelected?: GanttSelection | null;
    onSelectedChange?: (selection: GanttSelection | null) => void;
    /** Click a bar (or press Enter on it) to select it. On by default. */
    selectable?: boolean;
    /** Play the intro (bars wipe in row by row). On by default. */
    animate?: boolean;
    /** The most height the rows take, px. Rows scroll under fixed axes. No limit by default. */
    bodyHeight?: number;
    /** Draws a thin scrollbar on the scrolling rows. Off by default: they scroll with no bar. */
    scrollbar?: boolean;
    /** The scrolling rows element (a virtualizer's scroll element). */
    bodyRef?: React.Ref<HTMLDivElement>;
    /** Render only rows `[start, end)` (virtualization). Rows keep their places. */
    rowWindow?: GanttRowWindow;
    /**
     * Pan through time with a trackpad, Shift + wheel or by dragging the plot (with inertia), within
     * the data's range. The Today chip comes back. On by default.
     */
    pannable?: boolean;
    /** The direction time runs in. By default the page's own. */
    dir?: DirProp;
    /** The language of dates and numbers, a BCP 47 tag. The page's by default. */
    locale?: string;
    children?: React.ReactNode;
  };

function GanttChart<T extends Record<string, unknown>>({
  data,
  config = EMPTY_CONFIG,
  today: todayProp,
  scale: scaleProp,
  defaultScale = "month",
  onScaleChange,
  scales = GANTT_SCALE_NAMES,
  revealed: revealedProp,
  defaultRevealed = false,
  onRevealedChange,
  rowHeight = 44,
  barHeight = 20,
  highlightedKind = null,
  selected: selectedProp,
  defaultSelected = null,
  onSelectedChange,
  selectable = true,
  animate: animateIntro = true,
  bodyHeight,
  scrollbar = false,
  bodyRef,
  rowWindow: rowWindowProp,
  pannable = true,
  dir: dirProp = "auto",
  locale: localeProp,
  idKey,
  nameKey,
  startKey,
  endKey,
  segmentsKey,
  progressKey,
  dependenciesKey,
  groupKey,
  className,
  style,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  ...rest
}: GanttChartProps<T>) {
  // Read only in transitions, which are no part of the markup.
  const reduceMotion = useReducedMotion() === true;
  const enter = useIntroWindow(animateIntro);
  const messages = useMessages();
  const language = useLocale();
  const locale = localeProp ?? language;
  const formatters = React.useMemo(() => ganttFormatters(locale, messages), [locale, messages]);

  const { today, ready } = useChartToday(todayProp);

  const [requestedScale, setScale] = useControllable(scaleProp, defaultScale, onScaleChange);
  // A scale outside `scales` would size the view past the ticks and the pill labels.
  const scale: GanttScaleName = scales.includes(requestedScale)
    ? requestedScale
    : (scales[0] ?? "month");
  const [revealed, setRevealed] = useControllable(revealedProp, defaultRevealed, onRevealedChange);

  React.useEffect(() => {
    if (!ariaLabel && !ariaLabelledby) warnOnce("ganttChartNeedsName");
  }, [ariaLabel, ariaLabelledby]);

  // --- Rows -----------------------------------------------------------------------------------------

  const rows = React.useMemo<GanttRowLayout[]>(() => {
    const normalized = normalizeGanttRows(data, {
      idKey,
      nameKey,
      startKey,
      endKey,
      segmentsKey,
      progressKey,
      dependenciesKey,
      groupKey,
    });
    return normalized.map((row, index) => ganttLayoutRow(row, index, today));
  }, [
    data,
    today,
    idKey,
    nameKey,
    startKey,
    endKey,
    segmentsKey,
    progressKey,
    dependenciesKey,
    groupKey,
  ]);

  const { rowWindow, visibleRows } = useRowWindow(rows, rowWindowProp);

  // --- Viewport -------------------------------------------------------------------------------------

  const { t0, t1, reveal, pan, horizon, panDirection, resetPan, viewAdjusted, panBounds, zoomAt } =
    useGanttViewport({ rows, scales, scale, revealed, today, reduceMotion });

  // --- Slots ----------------------------------------------------------------------------------------

  const { slots, labelsEl, labelWidth, hasHeader, hasFooter } = slotLayout(children);
  const hasToday = hasTodayChip(children);

  // --- Measure --------------------------------------------------------------------------------------

  const rootRef = React.useRef<HTMLDivElement>(null);
  const plotRef = React.useRef<HTMLDivElement>(null);
  const dir = useChartDirection(rootRef, dirProp, ready);
  const rtl = dir === "rtl";
  const { regions, headerRef, footerRef, overlayRef, scrollRef, plotTopRef } =
    useGanttRegions(bodyRef);
  const [box, setBox] = React.useState({
    plotWidth: 0,
    plotStart: 0,
    plotTop: 0,
    width: 0,
    height: 0,
  });
  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    const plot = plotRef.current;
    if (!(root && plot)) return;
    const measure = () => {
      const r = root.getBoundingClientRect();
      const p = plot.getBoundingClientRect();
      setBox({
        plotWidth: p.width,
        plotStart: rtl ? r.right - p.right : p.left - r.left,
        // The position in the content: independent of where the body is scrolled.
        plotTop: p.top - r.top + (plot.closest("[data-gantt-body]")?.scrollTop ?? 0),
        width: r.width,
        height: r.height,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    // The plot can change width without the root (the label column).
    ro.observe(plot);
    return () => ro.disconnect();
  }, [ready, rtl]);

  // --- Hover and keyboard ---------------------------------------------------------------------------

  const [focus, setFocus] = React.useState<GanttFocus | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const {
    hover: pointerHover,
    onPointerMove: onHoverMove,
    onPointerLeave,
  } = useHoverCell({
    plotRef,
    rtl,
    plotWidth: box.plotWidth,
    rowCount: rows.length,
    rowHeight,
    t0,
    t1,
    following: focus !== null,
  });
  const panInput = useGanttPan({
    // The wheel listener attaches to the root, which the placeholder before `ready` does not have.
    enabled: pannable && ready,
    rtl,
    rootRef,
    plotRef,
    pan,
    t0,
    t1,
    plotWidth: box.plotWidth,
    bounds: panBounds,
    zoomAt,
    reduceMotion,
    onDragStart: onPointerLeave,
  });
  const [selected, setSelected] = useControllable(selectedProp, defaultSelected, onSelectedChange);
  const selectAtPointer = useSelectAtPointer({
    enabled: selectable,
    rtl,
    plotRef,
    rows,
    rowHeight,
    t0,
    t1,
    selected,
    setSelected,
  });

  // The keyboard's bar shows as if the pointer were on its first day in view.
  const focused = focus ? rows[focus.row]?.segments[focus.segment] : undefined;
  let focusHover: GanttHover | null = null;
  if (focus && focused) {
    const day = focusDay(focused.from, focused.to ?? Number.POSITIVE_INFINITY, t0.get(), t1.get());
    focusHover = {
      row: focus.row,
      day,
      x: ((day + 0.5 - t0.get()) / (t1.get() - t0.get())) * box.plotWidth,
    };
  }
  const hover = focusHover ?? pointerHover;

  const dayToDate = React.useCallback((day: number) => ganttAddDays(today, day), [today]);

  const kindLabel = (kind: string | undefined) =>
    (kind ? (config[kind]?.label ?? kind) : (config.default?.label ?? messages.ganttActive)) ?? "";

  /** Bring the focused bar into the view and into the scrolling rows. */
  const reveal_ = (next: GanttFocus) => {
    const layout = rows[next.row];
    const segment = layout?.segments[next.segment];
    if (!layout || !segment) return;
    const from = t0.get();
    const to = t1.get();
    const end = segment.to ?? segment.from + 1;
    if (pannable && (end <= from + 0.5 || segment.from >= to - 0.5)) {
      const { min, max } = panBounds();
      const goal = Math.min(max, Math.max(min, pan.get() + segment.from - from - 1));
      animate(pan, goal, reduceMotion ? { duration: 0 } : GANTT_VIEWPORT_TRANSITION);
    }
    const body = regions.body;
    if (body) {
      const top = next.row * rowHeight;
      if (top < body.scrollTop) body.scrollTo({ top });
      else if (top + rowHeight > body.scrollTop + body.clientHeight) {
        body.scrollTo({ top: top + rowHeight - body.clientHeight });
      }
    }
  };

  const show = (next: GanttFocus | null) => {
    setFocus(next);
    onPointerLeave();
    const layout = next ? rows[next.row] : undefined;
    const segment = next ? layout?.segments[next.segment] : undefined;
    if (!next || !layout || !segment) {
      setAnnouncement("");
      return;
    }
    reveal_(next);
    const percent = segment.segment.progress ?? layout.row.progress;
    setAnnouncement(
      messages.ganttAnnouncement(
        layout.row.name,
        kindLabel(segment.kind),
        formatters.day(segment.segment.start),
        segment.segment.end ? formatters.day(segment.segment.end) : null,
        percent === undefined ? null : Math.round(percent * 100),
        selected?.rowId === layout.row.id && selected.segment === next.segment,
      ),
    );
  };

  /** The first row at or after `from`, going `step`, that has a bar. */
  const rowWithBar = (from: number, step: 1 | -1): number | null => {
    for (let row = from; row >= 0 && row < rows.length; row += step) {
      if ((rows[row]?.segments.length ?? 0) > 0) return row;
    }
    return null;
  };

  /** The bar of `row` whose start is nearest the day. */
  const nearestSegment = (row: number, day: number) => {
    const segments = rows[row]?.segments ?? [];
    let best = 0;
    segments.forEach((segment, i) => {
      const current = segments[best];
      if (current && Math.abs(segment.from - day) < Math.abs(current.from - day)) best = i;
    });
    return best;
  };

  const goToRow = (row: number | null) => {
    if (row === null) return;
    show({ row, segment: nearestSegment(row, focused?.from ?? t0.get()) });
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (rows.length === 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === "Escape") {
      if (!focus) return;
      event.preventDefault();
      show(null);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      const layout = focus ? rows[focus.row] : undefined;
      if (!selectable || !focus || !layout) return;
      event.preventDefault();
      const on = selected?.rowId === layout.row.id && selected.segment === focus.segment;
      setSelected(on ? null : { rowId: layout.row.id, segment: focus.segment });
      setAnnouncement(
        on ? messages.chartSelectionCleared : messages.ganttSelected(layout.row.name),
      );
      return;
    }
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const moves = ["ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown", forward, back];
    if (!moves.includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home") return goToRow(rowWithBar(0, 1));
    if (event.key === "End") return goToRow(rowWithBar(rows.length - 1, -1));
    if (!focus) return goToRow(rowWithBar(rowWindow.start, 1));
    if (event.key === "ArrowDown") return goToRow(rowWithBar(focus.row + 1, 1));
    if (event.key === "ArrowUp") return goToRow(rowWithBar(focus.row - 1, -1));
    if (event.key === "PageDown") {
      return goToRow(rowWithBar(Math.min(rows.length - 1, focus.row + PAGE_ROWS), -1));
    }
    if (event.key === "PageUp") {
      return goToRow(rowWithBar(Math.max(0, focus.row - PAGE_ROWS), 1));
    }
    const count = rows[focus.row]?.segments.length ?? 0;
    const segment = focus.segment + (event.key === forward ? 1 : -1);
    if (segment >= 0 && segment < count) show({ row: focus.row, segment });
  };

  // --- Pointer --------------------------------------------------------------------------------------

  const plotProps: React.HTMLAttributes<HTMLDivElement> = {
    onPointerDown: panInput.onPointerDown,
    onPointerUp: (e) => {
      // A press that did not pan is a click.
      if (!panInput.onPointerUp(e)) selectAtPointer(e);
    },
    onPointerCancel: panInput.onPointerUp,
    onPointerMove: (e) => {
      // A drag owns the pointer: no hover while panning.
      if (!panInput.onPointerMove(e)) {
        if (focus) show(null);
        onHoverMove(e);
      }
    },
    onPointerLeave,
    onKeyDown,
    onFocus: (e) => {
      // Only a keyboard arrival picks a bar: a click focuses the box too, and the pointer does the rest.
      if (focus || e.target !== e.currentTarget) return;
      if (!e.currentTarget.matches(":focus-visible")) return;
      goToRow(rowWithBar(rowWindow.start, 1));
    },
    onBlur: (e) => {
      if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
      if (focus) show(null);
    },
  };

  // --- Context --------------------------------------------------------------------------------------

  const uid = React.useId().replace(/:/g, "");
  const [datePillActive, setDatePillActive] = React.useState(false);
  const patternKinds = Object.entries(config).filter(([, k]) => k.pattern);
  const patternId = React.useCallback(
    (kind: string | undefined) => {
      const look = ganttKind(config, kind);
      if (!look.pattern) return undefined;
      const key = kind && config[kind] ? kind : "default";
      return `gantt-${uid}-${key}`;
    },
    [config, uid],
  );

  const context = React.useMemo<GanttContextValue>(
    () => ({
      rows,
      visibleRows,
      rowWindow,
      config,
      today,
      dayToDate,
      scale,
      setScale,
      scales,
      revealed,
      setRevealed,
      t0,
      t1,
      reveal,
      pan,
      panDirection,
      resetPan,
      viewAdjusted,
      horizon,
      rowHeight,
      barHeight,
      plotWidth: box.plotWidth,
      enter,
      reduceMotion,
      hasToday,
      highlightedKind,
      selected,
      setSelected,
      datePillActive,
      setDatePillActive,
      patternId,
      rootRef,
      regions,
      plotOffset: { start: box.plotStart, top: box.plotTop },
      rootSize: { width: box.width, height: box.height },
      dir,
      rtl,
      locale,
      formatters,
    }),
    [
      rows,
      visibleRows,
      rowWindow,
      config,
      today,
      dayToDate,
      scale,
      setScale,
      scales,
      revealed,
      setRevealed,
      t0,
      t1,
      reveal,
      pan,
      panDirection,
      resetPan,
      viewAdjusted,
      horizon,
      rowHeight,
      barHeight,
      box,
      enter,
      reduceMotion,
      hasToday,
      highlightedKind,
      selected,
      setSelected,
      datePillActive,
      patternId,
      regions,
      dir,
      rtl,
      locale,
      formatters,
    ],
  );

  // --- The hidden table -----------------------------------------------------------------------------

  const windowed = rowWindow.start > 0 || rowWindow.end < rows.length;
  const extent = ganttDataExtent(rows, 1);
  const summary =
    rows.length === 0 || !extent
      ? messages.chartNoData
      : messages.ganttSummary(
          rows.length,
          formatters.day(dayToDate(extent.start)),
          formatters.day(dayToDate(extent.end)),
        );
  const names = new Map(rows.map((r) => [r.row.id, r.row.name]));
  const summaryId = `gantt-${uid}-summary`;
  const hintId = `gantt-${uid}-hint`;

  // Narrow containers (phones): the label column gives up to 68% to the plot.
  const columnWidth =
    box.width > 0 ? Math.min(labelWidth, Math.max(96, Math.round(box.width * 0.32))) : labelWidth;

  const rootStyle = {
    "--gantt-t0": t0,
    "--gantt-t1": t1,
    "--gantt-p": reveal,
    "--gantt-w": box.plotWidth,
    "--gantt-sign": rtl ? -1 : 1,
    "--gantt-row-h": `${rowHeight}px`,
    ...style,
  } as unknown as React.CSSProperties;

  const plotCol = labelsEl ? 2 : 1;
  const columns = labelsEl ? `${columnWidth}px minmax(0, 1fr)` : "minmax(0, 1fr)";
  // A scrolling body reserves a scrollbar gutter; header, footer and overlay reserve the same, so
  // their day positions stay in line with the plot.
  const gutter =
    bodyHeight === undefined
      ? undefined
      : cn("overflow-hidden [scrollbar-gutter:stable]", scrollbar && "ok-scrollbar");
  const bodyRow = hasHeader ? 2 : 1;
  const footerRow = bodyRow + 1;

  if (!ready) {
    // The same footprint as the chart, so the page does not jump when it appears.
    return (
      <div
        aria-busy="true"
        className={cn("relative w-full", className)}
        data-slot="gantt-chart"
        dir={dirProp === "auto" ? undefined : dirProp}
        style={{
          ...style,
          minHeight: chartHeight({
            rowsHeight: rows.length * rowHeight,
            bodyHeight,
            hasHeader,
            hasFooter,
          }),
        }}
      />
    );
  }

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <GanttContext.Provider value={context}>
          <GanttHoverContext.Provider value={hover}>
            <GanttFocusContext.Provider value={focus}>
              <m.div
                className={cn(
                  "ok-text relative w-full min-w-0 text-foreground select-none",
                  className,
                )}
                data-slot="gantt-chart"
                dir={dirProp === "auto" ? undefined : dirProp}
                ref={rootRef}
                style={rootStyle}
                {...(rest as Record<string, unknown>)}
              >
                {patternKinds.length > 0 ? (
                  <svg aria-hidden="true" className="absolute size-0">
                    {patternKinds.map(([kind, look]) => (
                      <GanttPatternDef id={`gantt-${uid}-${kind}`} key={kind} kind={look} />
                    ))}
                  </svg>
                ) : null}

                {slots.toolbar}

                <div className="grid" style={{ gridTemplateColumns: columns }}>
                  {hasHeader && labelsEl ? (
                    <div
                      className="flex items-end border-e border-b border-border px-5 pb-2.5 text-[13px] text-muted-foreground"
                      style={{ gridRow: 1, gridColumn: 1 }}
                    >
                      {labelsEl.props.title}
                    </div>
                  ) : null}
                  {hasHeader ? (
                    <div
                      className={cn("relative border-b border-border", gutter)}
                      data-slot="gantt-chart-header-region"
                      ref={headerRef}
                      style={{ gridRow: 1, gridColumn: plotCol, height: GANTT_HEADER_HEIGHT }}
                    >
                      {slots["axis-top"]}
                      {slots.header}
                    </div>
                  ) : null}

                  <GanttBody
                    bodyHeight={bodyHeight}
                    scrollbar={scrollbar}
                    columns={columns}
                    gridRow={bodyRow}
                    labels={labelsEl}
                    onPointerLeave={onPointerLeave}
                    pannable={pannable}
                    plotCol={plotCol}
                    plotHeight={rows.length * rowHeight}
                    plotProps={{
                      ...plotProps,
                      role: "group",
                      tabIndex: rows.length > 0 ? 0 : -1,
                      "aria-label": ariaLabel,
                      "aria-labelledby": ariaLabelledby,
                      "aria-describedby": [ariaDescribedby, summaryId, hintId]
                        .filter(Boolean)
                        .join(" "),
                      "aria-roledescription": messages.chartRoleDescription,
                    }}
                    plotRef={plotRef}
                    plotTopRef={plotTopRef}
                    scrollRef={scrollRef}
                  >
                    {slots.body}
                    {rows.length === 0 ? (
                      <p className="m-0 p-4 text-center text-sm text-muted-foreground">
                        {messages.chartNoData}
                      </p>
                    ) : null}
                  </GanttBody>

                  {hasFooter && labelsEl ? (
                    <div
                      className="border-e border-t border-border"
                      style={{ gridRow: footerRow, gridColumn: 1 }}
                    />
                  ) : null}
                  {hasFooter ? (
                    <div
                      className={cn("relative border-t border-border", gutter)}
                      ref={footerRef}
                      style={{
                        gridRow: footerRow,
                        gridColumn: plotCol,
                        height: GANTT_FOOTER_HEIGHT,
                      }}
                    >
                      {slots["axis-bottom"]}
                    </div>
                  ) : null}

                  {/* A layer over header and body for lines that cross the header border. */}
                  <div
                    aria-hidden="true"
                    className={cn("pointer-events-none relative overflow-hidden", gutter)}
                    ref={overlayRef}
                    style={{ gridRow: hasHeader ? "1 / 3" : "1 / 2", gridColumn: plotCol }}
                  />
                </div>

                <p className="sr-only" id={summaryId} suppressHydrationWarning>
                  {summary}
                </p>
                <p className="sr-only" id={hintId}>
                  {messages.ganttKeyboardHint}
                </p>
                <div aria-atomic="true" aria-live="polite" className="sr-only" role="status">
                  {announcement}
                </div>
                {rows.length > 0 ? (
                  // A table ignores a one pixel box, so the box around it is the one hidden.
                  <div className="sr-only">
                    <table>
                      <caption>
                        {windowed
                          ? messages.ganttTableWindow(
                              rowWindow.start + 1,
                              rowWindow.end,
                              rows.length,
                            )
                          : messages.chartDataTableCaption}
                      </caption>
                      <thead>
                        <tr>
                          <th scope="col">{messages.ganttTaskColumn}</th>
                          <th scope="col">{messages.ganttStatusColumn}</th>
                          <th scope="col">{messages.ganttStartColumn}</th>
                          <th scope="col">{messages.ganttEndColumn}</th>
                          <th scope="col">{messages.ganttProgressColumn}</th>
                          <th scope="col">{messages.ganttDependsColumn}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleRows.flatMap(({ row, segments }) =>
                          (segments.length > 0 ? segments : [undefined]).map((segment, i) => {
                            const progress = segment?.segment.progress ?? row.progress;
                            return (
                              <tr key={`${row.id}-${i}`}>
                                <th scope="row">{row.name}</th>
                                <td>{segment ? kindLabel(segment.kind) : messages.chartNoValue}</td>
                                <td suppressHydrationWarning>
                                  {segment
                                    ? formatters.day(segment.segment.start)
                                    : messages.chartNoValue}
                                </td>
                                <td suppressHydrationWarning>
                                  {segment?.segment.end
                                    ? formatters.day(segment.segment.end)
                                    : segment
                                      ? messages.ganttOpenEnded
                                      : messages.chartNoValue}
                                </td>
                                <td>
                                  {progress === undefined
                                    ? messages.chartNoValue
                                    : messages.ganttPercent(Math.round(progress * 100))}
                                </td>
                                <td>
                                  {row.dependencies
                                    .map((d) => names.get(d.id) ?? d.id)
                                    .join(", ") || messages.chartNoValue}
                                </td>
                              </tr>
                            );
                          }),
                        )}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </m.div>
            </GanttFocusContext.Provider>
          </GanttHoverContext.Provider>
        </GanttContext.Provider>
      </MotionConfig>
    </LazyMotion>
  );
}

GanttChart.displayName = "GanttChart";

export {
  GANTT_FOOTER_HEIGHT,
  GANTT_HEADER_HEIGHT,
  GANTT_VIEWPORT_TRANSITION,
  GANTT_ZOOM_TRANSITION,
  GanttChart,
  useGantt,
  useGanttFocus,
  useGanttHover,
};
export type { GanttChartProps, GanttSlot };
