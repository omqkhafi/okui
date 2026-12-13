// SPDX-License-Identifier: Apache-2.0
"use client";

import { AnimatePresence, useSpring, useTransform } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";
import { createPortal } from "react-dom";

import { RollingText } from "@/components/okui/chart";
import { useGantt, useGanttHover } from "@/components/okui/gantt-chart-context";
import { type GanttConfig, ganttKind, ganttKindColor } from "@/components/okui/gantt-chart-fill";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { LIT_EDGE } from "@/lib/okui/look-maps";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  CHART_CHIP,
  CHART_FLOAT,
  CHART_FLOAT_LOOK,
  CHART_FLOAT_TEXT,
  CHART_FLOAT_VALUE,
} from "@/lib/okui/chart-core";
import type { GanttRow, GanttSegment } from "@/lib/okui/gantt-chart-core";
import { cn } from "@/lib/utils";

// The hover of a Gantt chart: a crosshair on the hovered day, a date pill on the bottom axis and a
// panel beside the hovered row.

const HOVER_SPRING = { stiffness: 300, damping: 30 } as const;
const BOX_SPRING = { stiffness: 100, damping: 20 } as const;
const PANEL_ENTRANCE_SPRING = { type: "spring", stiffness: 300, damping: 25 } as const;
/** The distance between the pointer and the panel, px. */
const OFFSET = 16;
/** Sizes assumed before the panel is measured. */
const DEFAULT_WIDTH = 180;
const DEFAULT_HEIGHT = 80;

interface GanttTooltipContext<T = Record<string, unknown>> {
  row: GanttRow<T>;
  /** The segment under the pointer's day, if any. */
  segment: GanttSegment | undefined;
  date: Date;
}

interface GanttTooltipProps<T = Record<string, unknown>> {
  /** The panel content. By default the row name, the kind and date, start, progress and end. */
  content?: (ctx: GanttTooltipContext<T>) => React.ReactNode;
  /** A vertical line on the hovered day. On by default. */
  showCrosshair?: boolean;
  /** A rolling date pill on the bottom axis. On by default. */
  showDatePill?: boolean;
  /** Show the panel. On by default. */
  showBubble?: boolean;
  /** Ease the crosshair and pill between days (springs, rolling text). `false` snaps them. */
  animate?: boolean;
}

/** The crosshair, the date pill and the panel of the hovered day. Place it last in the chart. */
function GanttTooltip<T = Record<string, unknown>>({
  content,
  showCrosshair = true,
  showDatePill = true,
  showBubble = true,
  animate = true,
}: GanttTooltipProps<T>) {
  const {
    rows,
    rowWindow,
    rowHeight,
    dayToDate,
    regions,
    rootRef,
    rootSize,
    plotOffset,
    config,
    setDatePillActive,
    formatters,
    rtl,
    reduceMotion,
  } = useGantt();
  const hover = useGanttHover();
  React.useEffect(() => {
    setDatePillActive(showDatePill);
    return () => setDatePillActive(false);
  }, [showDatePill, setDatePillActive]);

  // Only while hovering: a panel that leaves keeps what it last showed.
  let shown: { ctx: GanttTooltipContext; x: number; y: number } | null = null;
  const layout = hover ? rows[hover.row] : undefined;
  if (hover && layout) {
    const seg = layout.segments.find(
      (s) => hover.day >= s.from && hover.day < (s.to ?? Number.POSITIVE_INFINITY),
    );
    shown = {
      ctx: { row: layout.row, segment: seg?.segment, date: dayToDate(hover.day) },
      x: plotOffset.start + hover.x,
      y: plotOffset.top + hover.row * rowHeight + rowHeight / 2 - (regions.body?.scrollTop ?? 0),
    };
  }
  const still = reduceMotion || !animate;
  const height = (rowWindow.end - rowWindow.start) * rowHeight;
  // The panel is drawn in the chart's root, above the plot that clips.
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null);
  React.useEffect(() => setRoot(rootRef.current), [rootRef]);

  return (
    <>
      {showCrosshair && hover ? (
        <Crosshair
          height={height}
          rtl={rtl}
          still={still}
          top={rowWindow.start * rowHeight}
          x={hover.x}
        />
      ) : null}

      {showDatePill && hover && regions.footer
        ? createPortal(
            <DatePill
              label={formatters.weekdayDate(dayToDate(hover.day))}
              rtl={rtl}
              still={still}
              x={hover.x}
            />,
            regions.footer,
          )
        : null}

      {showBubble && root
        ? createPortal(
            <AnimatePresence>
              {shown ? (
                <Panel
                  containerHeight={rootSize.height}
                  containerWidth={rootSize.width}
                  key="panel"
                  rtl={rtl}
                  still={still}
                  x={shown.x}
                  y={shown.y}
                >
                  {content?.(shown.ctx as GanttTooltipContext<T>) ?? (
                    <DefaultContent config={config} ctx={shown.ctx} />
                  )}
                </Panel>
              ) : null}
            </AnimatePresence>,
            root,
          )
        : null}
    </>
  );
}

GanttTooltip.displayName = "GanttTooltip";

/** The line on the hovered day, faded at both ends. `x` is px from the start edge. */
function Crosshair({
  x,
  top,
  height,
  rtl,
  still,
}: {
  x: number;
  top: number;
  height: number;
  rtl: boolean;
  still: boolean;
}) {
  const value = rtl ? -x : x;
  const spring = useSpring(value, HOVER_SPRING);
  React.useEffect(() => {
    if (still) spring.jump(value);
    else spring.set(value);
  }, [spring, still, value]);
  const center = rtl ? 0.5 : -0.5;
  const translate = useTransform(spring, (latest) => latest + center);
  return (
    <m.div
      aria-hidden="true"
      className="pointer-events-none absolute start-0 w-px"
      data-slot="gantt-chart-crosshair"
      style={{
        top,
        height,
        x: translate,
        backgroundImage:
          "linear-gradient(to bottom, transparent, var(--chart-crosshair, var(--border)) 10%, var(--chart-crosshair, var(--border)) 90%, transparent)",
      }}
    />
  );
}

/** The date of the hovered day, on the bottom axis. Its digits roll. */
function DatePill({
  x,
  label,
  rtl,
  still,
}: {
  x: number;
  label: string;
  rtl: boolean;
  still: boolean;
}) {
  const value = rtl ? -x : x;
  const spring = useSpring(value, HOVER_SPRING);
  React.useEffect(() => {
    if (still) spring.jump(value);
    else spring.set(value);
  }, [spring, still, value]);
  return (
    <m.div
      animate={{ opacity: 1 }}
      aria-hidden="true"
      className="pointer-events-none absolute start-0 top-1/2 z-20 flex w-0 -translate-y-1/2 justify-center"
      data-slot="gantt-chart-date-pill"
      initial={{ opacity: 0 }}
      style={{ x: spring }}
      transition={{ duration: still ? 0 : 0.2 }}
    >
      <span
        className={cn(
          CHART_CHIP,
          "flex h-6 w-max shrink-0 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap shadow-lg",
        )}
      >
        {/* A timeline has too many days to roll through: the text swaps at once. */}
        {label}
      </span>
    </m.div>
  );
}

/**
 * The panel beside the hovered cell: toward the end of the chart, or toward the start when it would
 * cross the edge, and held inside the chart vertically. `x` is px from the start edge.
 */
function Panel({
  x,
  y,
  containerWidth,
  containerHeight,
  rtl,
  still,
  children,
}: {
  x: number;
  y: number;
  containerWidth: number;
  containerHeight: number;
  rtl: boolean;
  still: boolean;
  children: React.ReactNode;
}) {
  const { variant: look, depth } = useFieldLook({});
  const ref = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      // Layout sizes, so the entrance's scale does not count.
      if (el.offsetWidth > 0) setSize({ width: el.offsetWidth, height: el.offsetHeight });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const { width, height } = size ?? { width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT };
  const flipped = x + width + OFFSET > containerWidth;
  const start = flipped ? x - OFFSET - width : x + OFFSET;
  const goalX = rtl ? -start : start;
  const goalY = Math.max(OFFSET, Math.min(y - height / 2, containerHeight - height - OFFSET));
  const left = useSpring(goalX, BOX_SPRING);
  const top = useSpring(goalY, BOX_SPRING);
  // The panel jumps to its first measured place, then springs.
  const placed = React.useRef(false);
  React.useLayoutEffect(() => {
    if (placed.current && !still) {
      left.set(goalX);
      top.set(goalY);
    } else {
      left.jump(goalX);
      top.jump(goalY);
    }
    placed.current = size !== null;
  }, [goalX, goalY, left, top, still, size]);

  const towardEnd = rtl ? -1 : 1;
  const originSide = flipped === rtl ? "left" : "right";
  return (
    <m.div
      animate={{ opacity: 1 }}
      aria-hidden="true"
      className="pointer-events-none absolute start-0 top-0 z-50"
      data-slot="gantt-chart-tooltip"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      ref={ref}
      style={{ x: left, y: top }}
      transition={{ duration: 0.1 }}
    >
      <m.div
        animate={{ scale: 1, x: 0 }}
        initial={still ? false : { scale: 0.85, x: (flipped ? 20 : -20) * towardEnd }}
        key={flipped ? "flipped" : "default"}
        style={{ transformOrigin: `${originSide} top` }}
        transition={PANEL_ENTRANCE_SPRING}
      >
        <div
          className={cn(
            CHART_FLOAT,
            CHART_FLOAT_LOOK[look],
            depth && LIT_EDGE[look],
            "overflow-hidden text-sm",
          )}
        >
          {children}
        </div>
      </m.div>
    </m.div>
  );
}

/** The heading of a tooltip panel. */
function GanttTooltipHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn(CHART_FLOAT_TEXT, "border-b border-border px-3.5 py-2.5 font-medium")}>
      {children}
    </div>
  );
}

/** A label and its value in a tooltip panel. */
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-6">
      <span
        className={cn(
          CHART_FLOAT_TEXT,
          "ps-4 text-(color:--chart-tooltip-muted,var(--muted-foreground))",
        )}
      >
        {label}
      </span>
      <RollingText className={cn(CHART_FLOAT_VALUE, "font-medium tabular-nums")} text={value} />
    </div>
  );
}

function DefaultContent({ ctx, config }: { ctx: GanttTooltipContext; config: GanttConfig }) {
  const messages = useMessages();
  const { formatters } = useGantt();
  const { row, segment, date } = ctx;
  const look = segment ? ganttKind(config, segment.kind) : undefined;
  const first = row.segments[0];
  const lastSegment = row.segments.at(-1);
  const progress = segment?.progress ?? row.progress;
  const kind =
    look?.label ?? segment?.kind ?? (segment ? messages.ganttActive : messages.chartNoValue);
  return (
    <div className="min-w-[200px]">
      <GanttTooltipHeader>{row.name}</GanttTooltipHeader>
      <div className="space-y-2 px-3.5 py-3">
        <div className="flex items-center justify-between gap-6">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: look ? ganttKindColor(look) : "var(--border)" }}
            />
            <span className={cn(CHART_FLOAT_TEXT, "font-medium")}>{kind}</span>
          </div>
          <RollingText
            className={cn(
              CHART_FLOAT_VALUE,
              "text-(color:--chart-tooltip-muted,var(--muted-foreground)) tabular-nums",
            )}
            text={formatters.day(date)}
          />
        </div>
        {first ? (
          <Row label={messages.ganttStartColumn} value={formatters.day(first.start)} />
        ) : null}
        {progress === undefined ? null : (
          <Row
            label={messages.ganttProgressColumn}
            value={messages.ganttPercent(Math.round(progress * 100))}
          />
        )}
        {lastSegment?.end ? (
          <Row label={messages.ganttEndColumn} value={formatters.day(lastSegment.end)} />
        ) : null}
      </div>
    </div>
  );
}

export { GanttTooltip, GanttTooltipHeader };
export type { GanttTooltipContext, GanttTooltipProps };
