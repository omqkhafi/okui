// SPDX-License-Identifier: Apache-2.0
"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { useGantt, useGanttFocus, useGanttHover } from "@/components/okui/gantt-chart-context";
import {
  type GanttConfig,
  GanttPatternFill,
  ganttFillStyle,
  ganttKind,
} from "@/components/okui/gantt-chart-fill";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  type GanttDaySegment,
  type GanttRow,
  type GanttRowLayout,
  type GanttSegment,
  ganttSegmentNotches,
  ganttSegmentProgress,
  ganttSegmentStyle,
  ganttStaggerIndex,
  ganttWidth,
  ganttX,
} from "@/lib/okui/gantt-chart-core";
import { cn } from "@/lib/utils";

// The bars of a Gantt chart: a track, one rounded block per segment (styled by its `kind` in the
// chart `config`), labels at both ends and a row by row wipe on the intro, from the start edge. Rows
// that are out of view leave a pill that says where their bar is.

const ENTER_EASE = [0.85, 0, 0.15, 1] as const;

/** The selected bar: an outline in the focus color, drawn inside its edge. */
const GANTT_SELECTED_MARK = "outline-2 -outline-offset-2 outline-(--ok-ring-color)";
/** The bar the keyboard is on: the focus ring, outside the bar. */
const GANTT_FOCUS_MARK =
  "outline-(length:--ok-ring-width) outline-offset-(--ok-ring-offset) outline-(--ok-ring-color)";
/** A bar under the pointer (or its day under the cursor) steps up by a wash of the text color. */
const GANTT_BAR_HOVER = "after:absolute after:inset-0 after:bg-(--ok-fill-2)";
const ROW_STAGGER = 0.035;

type RowLabel<T> = boolean | ((row: GanttRow<T>) => React.ReactNode);

interface GanttBarsProps<T = Record<string, unknown>> {
  /** A rounded track that hugs the bars of each row. On by default. */
  track?: boolean;
  /** The track padding around the bars, px. 4 by default. */
  trackPadding?: number;
  /** The corner radius of a segment, px (the track gets radius + padding). 5 by default. */
  radius?: number;
  /** The gap between neighboring segments, px. 3 by default. */
  gap?: number;
  /** Fade the other rows while one is hovered. On by default. */
  dimOnHover?: boolean;
  /** A date before each bar. `true` is the start date. On by default. */
  startLabel?: RowLabel<T>;
  /** A label after each bar (such as "Ends Dec 7"). None by default. */
  endLabel?: RowLabel<T>;
  /** Content inside a segment, clipped to it. */
  segmentLabel?: (segment: GanttSegment, row: GanttRow<T>) => React.ReactNode;
  /** Thin notches inside segments (renewals, milestones). */
  notches?: (row: GanttRow<T>) => Array<Date | string | number>;
  /**
   * Show `progress` from the data (row or segment, 0 to 1): the done part keeps its fill and the rest
   * fades to `progressRemainingOpacity`. On by default.
   */
  showProgress?: boolean;
  /** The opacity of the part not done yet. 0.35 by default. */
  progressRemainingOpacity?: number;
  className?: string;
}

/** Bars for every row, placed by the dates of its segments. */
function GanttBars<T = Record<string, unknown>>(props: GanttBarsProps<T>) {
  const { visibleRows, rowWindow, rowHeight, highlightedKind, reduceMotion } = useGantt();
  const hover = useGanttHover();
  const focus = useGanttFocus();
  const dimOnHover = props.dimOnHover ?? true;

  return (
    <div aria-hidden="true" className={cn("absolute inset-0", props.className)}>
      <AnimatePresence>
        {hover ? (
          <m.div
            animate={{ opacity: 1, y: hover.row * rowHeight }}
            className="pointer-events-none absolute inset-x-0 top-0 bg-(--ok-fill-1)"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0, y: hover.row * rowHeight }}
            key="band"
            style={{ height: rowHeight }}
            transition={
              reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }
            }
          />
        ) : null}
      </AnimatePresence>
      {/* Rows before the window (virtualization) keep their space. */}
      <div style={{ height: rowWindow.start * rowHeight }} />
      {visibleRows.map((layout) => {
        let state: RowState = "idle";
        if (hover && dimOnHover) state = hover.row === layout.index ? "active" : "dim";
        return (
          <GanttBarRow
            focusedSegment={focus?.row === layout.index ? focus.segment : null}
            highlightedKind={highlightedKind}
            hoverDay={hover && hover.row === layout.index ? hover.day : null}
            key={layout.row.id}
            layout={layout}
            props={props as GanttBarsProps}
            state={state}
          />
        );
      })}
    </div>
  );
}

GanttBars.displayName = "GanttBars";

type RowState = "idle" | "active" | "dim";

const GanttBarRow = React.memo(function GanttBarRow({
  layout,
  state,
  hoverDay,
  focusedSegment,
  highlightedKind,
  props,
}: {
  layout: GanttRowLayout;
  state: RowState;
  hoverDay: number | null;
  focusedSegment: number | null;
  highlightedKind: string | null;
  props: GanttBarsProps;
}) {
  const {
    track = true,
    trackPadding = 4,
    radius = 5,
    gap = 3,
    startLabel = true,
    endLabel,
    segmentLabel,
    notches,
    showProgress = true,
    progressRemainingOpacity = 0.35,
  } = props;
  const {
    config,
    horizon,
    enter,
    rowHeight,
    barHeight,
    today,
    dayToDate,
    patternId,
    rowWindow,
    selected,
    formatters,
    rtl,
    reduceMotion,
  } = useGantt();
  const messages = useMessages();
  const { row, index, segments, start, end } = layout;
  if (start === null || segments.length === 0) return <div style={{ height: rowHeight }} />;

  const selectedSeg = selected?.rowId === row.id ? layout.segments[selected.segment] : undefined;
  const focusedSeg = focusedSegment === null ? undefined : segments[focusedSegment];
  const openEnd = horizon.end + 1;
  const last = end ?? openEnd;
  const delay = 0.15 + ganttStaggerIndex(index, rowWindow) * ROW_STAGGER;
  const fmt = (day: number) => formatters.day(dayToDate(day));
  const renderLabel = (label: RowLabel<Record<string, unknown>> | undefined, fallback: string) => {
    if (!label) return null;
    return label === true ? fallback : label(row);
  };

  const trackHeight = barHeight + trackPadding * 2;
  const dim = state === "dim" ? "opacity-(--ok-disabled-opacity)" : undefined;

  /** A box over one segment, for the selection and the keyboard focus. */
  const overlay = (slot: string, segment: GanttDaySegment, mark: string) => (
    <m.div
      animate={{ opacity: 1 }}
      className={cn("pointer-events-none absolute top-1/2", mark)}
      data-slot={slot}
      initial={{ opacity: 0 }}
      key={`${slot}-${segment.from}`}
      style={{
        ...ganttSegmentStyle(segment.from, segment.to ?? openEnd, gap),
        height: barHeight,
        marginTop: -barHeight / 2,
        borderRadius: radius,
      }}
      transition={{ duration: reduceMotion ? 0 : 0.12, ease: "easeOut" }}
    />
  );

  return (
    <div className="relative" data-slot="gantt-chart-row" style={{ height: rowHeight }}>
      {track ? (
        <m.div
          animate={{ opacity: 1, scaleX: 1 }}
          className={cn(
            "absolute top-1/2 -translate-y-1/2 bg-(--ok-fill-1) transition-opacity duration-(--ok-dur-base) ltr:origin-left rtl:origin-right",
            dim,
          )}
          initial={enter ? { opacity: 0, scaleX: 0.96 } : false}
          style={{
            insetInlineStart: `calc(${ganttX(start)} + ${gap / 2 - trackPadding}px)`,
            width: ganttWidth(last - start, trackPadding * 2 - gap),
            height: trackHeight,
            borderRadius: radius + trackPadding,
          }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.6, ease: [0.32, 0.72, 0, 1], delay: delay * 0.6 }
          }
        />
      ) : null}

      {/* Bars and labels wipe in from the start edge, one row after another. The wipe is a variable,
          so the page direction picks the side it runs from. */}
      <m.div
        animate={{ "--gantt-wipe": "0%" }}
        className={cn(
          "ok-gantt-wipe absolute inset-0 transition-opacity duration-(--ok-dur-base)",
          dim,
        )}
        initial={enter ? { "--gantt-wipe": "100%" } : false}
        transition={reduceMotion ? { duration: 0 } : { duration: 1.1, ease: ENTER_EASE, delay }}
      >
        {startLabel ? (
          <span
            className="absolute top-1/2 -translate-x-full -translate-y-1/2 pe-3 text-2xs whitespace-nowrap text-muted-foreground tabular-nums rtl:translate-x-full"
            style={{ insetInlineStart: ganttX(start) }}
          >
            {renderLabel(startLabel, fmt(start))}
          </span>
        ) : null}

        {segments
          .filter(
            (seg) => (seg.to === null || seg.to >= horizon.start) && seg.from <= horizon.end + 1,
          )
          .map((seg) => (
            <Segment
              barHeight={barHeight}
              config={config}
              dimmed={Boolean(highlightedKind && seg.kind !== highlightedKind)}
              enter={enter}
              gap={gap}
              hovered={hoverDay !== null && hoverDay >= seg.from && hoverDay < (seg.to ?? openEnd)}
              key={`${seg.kind ?? "seg"}-${seg.from}`}
              notches={
                notches
                  ? ganttSegmentNotches(notches(row), today, seg.from, seg.to ?? openEnd)
                  : undefined
              }
              openEnd={openEnd}
              patternId={patternId(seg.kind)}
              progress={showProgress ? ganttSegmentProgress(seg, row, start, end) : undefined}
              progressDelay={delay + 0.55}
              progressRemainingOpacity={progressRemainingOpacity}
              radius={radius}
              reduceMotion={reduceMotion}
              rowActive={state === "active"}
              rtl={rtl}
              seg={seg}
            >
              {segmentLabel?.(seg.segment, row)}
            </Segment>
          ))}

        {/* Started before the view: its start date, held at the start edge. */}
        <span
          className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-2xs whitespace-nowrap text-muted-foreground tabular-nums"
          style={{ opacity: startedBeforeViewCss(start, end) }}
        >
          ‹ {fmt(start)}
        </span>

        {end !== null && endLabel ? (
          <span
            className="absolute top-1/2 -translate-y-1/2 ps-3 text-2xs whitespace-nowrap text-muted-foreground tabular-nums"
            style={{ insetInlineStart: ganttX(end) }}
          >
            {renderLabel(endLabel, fmt(end))}
          </span>
        ) : null}
      </m.div>

      {/* Selected: an outline in the focus color that hugs the bar, above any progress mask. It is an
          outline, so it casts no shadow and sits with the keyboard focus ring. */}
      {selectedSeg ? overlay("gantt-chart-selected", selectedSeg, GANTT_SELECTED_MARK) : null}
      {/* The keyboard's bar. */}
      {focusedSeg ? overlay("gantt-chart-focus", focusedSeg, GANTT_FOCUS_MARK) : null}

      {/* Where the bar is, while it is out of sight. */}
      {end === null ? null : (
        <OffViewPill
          className={cn("start-2", dim)}
          delay={delay + 0.3}
          enter={enter}
          from={-6}
          opacity={`clamp(0, calc((var(--gantt-t0) - ${end}) * 2 + 1), 1)`}
          reduceMotion={reduceMotion}
        >
          ‹ {messages.ganttRange(fmt(start), fmt(end))}
        </OffViewPill>
      )}
      <OffViewPill
        className={cn("end-2", dim)}
        delay={delay + 0.3}
        enter={enter}
        from={6}
        opacity={`clamp(0, calc((${start} - var(--gantt-t1)) * 2 + 1), 1)`}
        reduceMotion={reduceMotion}
      >
        {end === null ? messages.ganttFrom(fmt(start)) : messages.ganttRange(fmt(start), fmt(end))}{" "}
        ›
      </OffViewPill>
    </div>
  );
});

/** The "‹ start" label: on while the bar started before the view and is still in it. */
function startedBeforeViewCss(start: number, end: number | null): string {
  const started = `clamp(0, calc((var(--gantt-t0) - ${start}) * 2), 1)`;
  return end === null
    ? started
    : `min(${started}, clamp(0, calc((${end} - var(--gantt-t0)) * 2 - 1), 1))`;
}

/** A small pill at a plot edge, shown (by CSS, live) while its bar is out of view. */
function OffViewPill({
  className,
  opacity,
  enter,
  delay,
  from,
  reduceMotion,
  children,
}: {
  className?: string;
  opacity: string;
  enter: boolean;
  delay: number;
  /** How far it slides in, px, toward the edge it sits at. */
  from: number;
  reduceMotion: boolean;
  children: React.ReactNode;
}) {
  return (
    <m.span
      animate={{ "--gantt-slide": 0 }}
      className={cn(
        "pointer-events-none absolute top-1/2 -translate-y-1/2 transition-opacity duration-(--ok-dur-base) motion-reduce:transform-none!",
        className,
      )}
      initial={enter ? { "--gantt-slide": 1 } : false}
      style={{
        transform: `translateX(calc(var(--gantt-slide, 0) * var(--gantt-sign) * ${from}px))`,
      }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.5, delay }}
    >
      <span
        className="block rounded-(--ok-radius-badge) bg-(--ok-fill-1) px-2.5 py-1.5 text-2xs whitespace-nowrap text-muted-foreground tabular-nums"
        style={{ opacity }}
      >
        {children}
      </span>
    </m.span>
  );
}

function Segment({
  seg,
  config,
  openEnd,
  gap,
  radius,
  barHeight,
  hovered,
  rowActive,
  dimmed,
  patternId,
  notches,
  progress,
  progressDelay,
  progressRemainingOpacity,
  enter,
  rtl,
  reduceMotion,
  children,
}: {
  seg: GanttDaySegment;
  config: GanttConfig;
  openEnd: number;
  gap: number;
  radius: number;
  barHeight: number;
  hovered: boolean;
  rowActive: boolean;
  dimmed: boolean;
  patternId?: string;
  notches?: number[];
  progress?: number;
  progressDelay: number;
  progressRemainingOpacity: number;
  enter: boolean;
  rtl: boolean;
  reduceMotion: boolean;
  children?: React.ReactNode;
}) {
  const look = ganttKind(config, seg.kind);
  const to = seg.to ?? openEnd;
  const partial = progress !== undefined && progress < 1;
  // The done part keeps full alpha and the rest is masked down. The edge is a CSS variable, so it can
  // sweep in from 0 on the intro.
  const mask = partial
    ? `linear-gradient(to ${rtl ? "left" : "right"}, black var(--gantt-progress), color-mix(in srgb, black ${progressRemainingOpacity * 100}%, transparent) var(--gantt-progress))`
    : undefined;
  const progressTo = `${(progress ?? 0) * 100}%`;
  return (
    <m.div
      animate={partial ? { "--gantt-progress": progressTo } : undefined}
      className={cn(
        "absolute top-1/2 -translate-y-1/2 overflow-hidden transition-[filter,box-shadow,opacity] duration-(--ok-dur-base) ease-(--ok-ease-out)",
        rowActive && "brightness-110 dark:brightness-125",
        hovered && GANTT_BAR_HOVER,
        dimmed && "opacity-25",
        look.className,
      )}
      data-kind={seg.kind}
      data-slot="gantt-chart-bar"
      initial={partial && enter ? { "--gantt-progress": "0%" } : false}
      style={{
        ...ganttSegmentStyle(seg.from, to, gap),
        ...ganttFillStyle(look, rtl),
        height: barHeight,
        borderRadius: radius,
        ...(partial ? ({ maskImage: mask, WebkitMaskImage: mask } as React.CSSProperties) : null),
      }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.9, ease: [0.32, 0.72, 0, 1], delay: progressDelay }
      }
    >
      {patternId ? <GanttPatternFill patternId={patternId} /> : null}
      {notches?.map((n) => (
        <span
          className="absolute inset-y-1 w-px bg-card/60"
          key={n}
          style={{ insetInlineStart: `${((n - seg.from) / (to - seg.from)) * 100}%` }}
        />
      ))}
      {children ? (
        <span className="absolute inset-y-0 start-2 flex items-center text-2xs font-medium whitespace-nowrap text-foreground">
          {children}
        </span>
      ) : null}
      {partial && progress > 0 ? (
        <span
          className="absolute inset-y-1 w-0.5 -translate-x-full rounded-full bg-(--ok-fill-strong) rtl:translate-x-full"
          style={{ insetInlineStart: "var(--gantt-progress)" }}
        />
      ) : null}
    </m.div>
  );
}

export { GanttBars };
export type { GanttBarsProps };
