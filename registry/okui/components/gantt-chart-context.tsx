// SPDX-License-Identifier: Apache-2.0
"use client";

import type { MotionValue } from "motion/react";
import * as React from "react";

import type { GanttConfig } from "@/components/okui/gantt-chart-fill";
import type {
  GanttFormatters,
  GanttRowLayout,
  GanttRowWindow,
  GanttScaleName,
  GanttSelection,
} from "@/lib/okui/gantt-chart-core";
import type { Direction } from "@/lib/okui/chart-core";

// What the parts of a Gantt chart read from its root: the rows, the visible range as motion values
// and the state that the reader changes (scale, reveal, selection, hover).

type GanttRegions = {
  header: HTMLDivElement | null;
  footer: HTMLDivElement | null;
  /** Spans the header and the body over the plot column (the today line). */
  overlay: HTMLDivElement | null;
  /** The scrolling body (labels and plot) when `bodyHeight` is set. */
  body: HTMLDivElement | null;
  /** The top layer of the plot (above the bars), in plot coordinates: handles. */
  plotTop: HTMLDivElement | null;
};

type GanttContextValue = {
  rows: GanttRowLayout[];
  /** The rows that render: `rows` cut to `rowWindow` (virtualization). */
  visibleRows: GanttRowLayout[];
  rowWindow: GanttRowWindow;
  config: GanttConfig;
  /** Local midnight of the chart's "today". */
  today: Date;
  dayToDate: (day: number) => Date;
  scale: GanttScaleName;
  setScale: (scale: GanttScaleName) => void;
  scales: GanttScaleName[];
  revealed: boolean;
  setRevealed: (revealed: boolean) => void;
  /** The start and the end of the visible range, in days from today. */
  t0: MotionValue<number>;
  t1: MotionValue<number>;
  /** The Today reveal morph, 0 to 1. */
  reveal: MotionValue<number>;
  /** The pan offset in days (0 = the scale's view of today). Already part of `t0` and `t1`. */
  pan: MotionValue<number>;
  /** Today's side once panned away: 1 = the view is later, -1 = earlier. */
  panDirection: -1 | 0 | 1;
  /** Glide back to the scale's view of today (no pan, no pinch zoom). */
  resetPan: () => void;
  /** The view has been panned or pinched away from the scale's view. */
  viewAdjusted: boolean;
  /** The widest range any scale can show (days from today, end exclusive). */
  horizon: { start: number; end: number };
  rowHeight: number;
  barHeight: number;
  plotWidth: number;
  /** Play the intro (false after it, and with `animate={false}`). */
  enter: boolean;
  reduceMotion: boolean;
  /** A `<GanttToday>` is mounted (the axis hides the month label it replaces). */
  hasToday: boolean;
  highlightedKind: string | null;
  /** The selected segment (click a bar), or null. */
  selected: GanttSelection | null;
  setSelected: (selection: GanttSelection | null) => void;
  /** A `GanttTooltip` date pill is on (the axis `hoverEffect="auto"` fades). */
  datePillActive: boolean;
  setDatePillActive: (active: boolean) => void;
  patternId: (kind: string | undefined) => string | undefined;
  rootRef: React.RefObject<HTMLDivElement | null>;
  regions: GanttRegions;
  /** The plot's offset inside the root (for the floating tooltip), from the start edge, px. */
  plotOffset: { start: number; top: number };
  rootSize: { width: number; height: number };
  /** The direction time runs in: from the start edge to the end edge. */
  dir: Direction;
  rtl: boolean;
  /** The language tag of the dates and numbers. */
  locale: string;
  formatters: GanttFormatters;
};

type GanttHover = {
  /** The row index under the pointer. */
  row: number;
  /** The day offset under the pointer. */
  day: number;
  /** The center of the day inside the plot, px from the start edge. */
  x: number;
};

/** The bar the keyboard is on. */
type GanttFocus = { row: number; segment: number };

const GanttContext = React.createContext<GanttContextValue | null>(null);
const GanttHoverContext = React.createContext<GanttHover | null>(null);
const GanttFocusContext = React.createContext<GanttFocus | null>(null);

/** The state and layout of a Gantt chart. Use it inside `<GanttChart>`. */
function useGantt(): GanttContextValue {
  const value = React.useContext(GanttContext);
  if (!value) throw new Error("useGantt must be used within <GanttChart>.");
  return value;
}

/** Same as `useGantt`, or `null` outside a chart. */
function useOptionalGantt(): GanttContextValue | null {
  return React.useContext(GanttContext);
}

/** The hovered row and day, or `null`. It re-renders on pointer moves. */
function useGanttHover(): GanttHover | null {
  return React.useContext(GanttHoverContext);
}

/** The bar the keyboard is on, or `null`. */
function useGanttFocus(): GanttFocus | null {
  return React.useContext(GanttFocusContext);
}

export {
  GanttContext,
  GanttFocusContext,
  GanttHoverContext,
  useGantt,
  useGanttFocus,
  useGanttHover,
  useOptionalGantt,
};
export type { GanttContextValue, GanttFocus, GanttHover, GanttRegions };
