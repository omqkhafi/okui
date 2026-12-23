// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { ChartAnchor, ChartPortal, useChart, useChartActive } from "@/components/okui/chart";
import {
  CHART_FLOAT,
  CHART_FLOAT_TEXT,
  DEFAULT_Y_AXIS_ID,
  nearestIndex,
  xNumber,
} from "@/lib/okui/chart-core";
import { cn } from "@/lib/utils";

// Notes on a chart: markers at dates and a callout tied to one point.

type ChartMarker = {
  /** The place on a continuous x axis. */
  date: Date | number;
  /** What is drawn in the badge: an icon or an emoji. */
  icon: React.ReactNode;
  /** The name of the marker. It is shown in the tooltip and read out with the point. */
  title: string;
  description?: string;
  /** Drawn in place of the title and the description. The title is still the name read out. */
  content?: React.ReactNode;
  /** The background of the badge. */
  color?: string;
  /** A small count on the badge, for a marker that stands for several things. */
  count?: number;
  /** Run when the badge is pressed, or Enter is pressed on its point with the keyboard. */
  onClick?: () => void;
  /** An address the badge goes to, when there is no `onClick`. */
  href?: string;
  /** `_blank` opens `href` in a new tab. */
  target?: "_blank" | "_self";
};

type ChartMarkersProps = {
  items: ChartMarker[];
  /** A dashed line from each marker down to the axis. On by default. */
  showLines?: boolean;
  /** The width of a badge in pixels. It is 28 by default. */
  size?: number;
  /** The badges fade and grow in once the chart is drawn. On by default; reduced motion skips it. */
  animate?: boolean;
};

const DAY = 86_400_000;
// How far the badges of one day fan out from their place, and over how wide an arc, in degrees.
const FAN_RADIUS = 50;
const FAN_ANGLE = 160;

/** Markers of one day share a badge. A time is a day in UTC, as the chart writes its dates. */
function dayOf(value: Date | number): number {
  return value instanceof Date ? Math.floor(value.getTime() / DAY) : value;
}

function actionOf(item: ChartMarker): (() => void) | undefined {
  if (item.onClick) return item.onClick;
  const { href, target } = item;
  if (!href) return undefined;
  return () => {
    if (target === "_blank") window.open(href, "_blank", "noopener,noreferrer");
    else window.location.assign(href);
  };
}

/** The markers of the day of the active point, for a part of a tooltip you draw yourself. */
function useActiveMarkers(items: ChartMarker[]): ChartMarker[] {
  const { xValues } = useChart();
  const active = useChartActive();
  const value = active ? xValues[active.index] : undefined;
  if (value === undefined || typeof value === "string") return [];
  return items.filter((item) => dayOf(item.date) === dayOf(value));
}

function MarkerBadge({
  item,
  size,
  hidden,
}: {
  item: ChartMarker;
  size: number;
  hidden?: boolean;
}) {
  return (
    <span className="group/marker relative flex">
      <Button
        variant="secondary"
        size="icon-sm"
        tabIndex={-1}
        aria-hidden="true"
        onClick={actionOf(item)}
        className="rounded-(--ok-radius-badge) bg-popover text-sm leading-none transition-[opacity,scale] duration-(--ok-dur-hover) motion-reduce:transition-none"
        style={{
          width: size,
          height: size,
          backgroundColor: item.color,
          opacity: hidden ? 0 : 1,
          scale: hidden ? 0.6 : 1,
        }}
      >
        {item.icon}
      </Button>
      {hidden ? null : (
        <span
          aria-hidden="true"
          className={cn(
            CHART_FLOAT,
            "pointer-events-none absolute top-full z-(--ok-z-float) mt-1 flex w-max max-w-(--ok-chart-note-max) -translate-x-1/2 flex-col gap-0.5 px-2.5 py-1.5 text-xs opacity-0 transition-opacity duration-(--ok-dur-hover) group-hover/marker:opacity-100 motion-reduce:transition-none rtl:translate-x-1/2",
          )}
        >
          {item.content ?? (
            <>
              <span className={cn(CHART_FLOAT_TEXT, "font-medium")}>{item.title}</span>
              {item.description ? (
                <span className={cn(CHART_FLOAT_TEXT, "text-muted-foreground")}>
                  {item.description}
                </span>
              ) : null}
            </>
          )}
        </span>
      )}
    </span>
  );
}

/** The badge of one day, which fans the day's other markers out in an arc while the pointer is on it. */
function MarkerStack({ markers, size }: { markers: ChartMarker[]; size: number }) {
  const { rtl } = useChart();
  const [open, setOpen] = React.useState(false);
  const first = markers[0]!;
  const many = markers.length > 1;
  const count = many ? markers.length : first.count;
  return (
    <span
      className="pointer-events-auto relative flex"
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
    >
      {/* Covers the whole fan, so the pointer can travel from the badge to any of its markers. */}
      {many && open ? (
        <span aria-hidden="true" className="absolute rounded-full" style={{ inset: -FAN_RADIUS }} />
      ) : null}
      <MarkerBadge item={first} size={size} hidden={many && open} />
      {count !== undefined && !(many && open) ? (
        <span
          aria-hidden="true"
          data-slot="chart-marker-count"
          className="pointer-events-none absolute -end-1 -top-1 flex size-4 items-center justify-center rounded-(--ok-radius-badge) bg-foreground text-2xs leading-none font-medium text-background tabular-nums"
        >
          <bdi>{count}</bdi>
        </span>
      ) : null}
      {many
        ? markers.map((item, index) => {
            const angle = -90 - FAN_ANGLE / 2 + (index * FAN_ANGLE) / (markers.length - 1);
            const x = Math.cos((angle * Math.PI) / 180) * FAN_RADIUS * (rtl ? -1 : 1);
            const y = Math.sin((angle * Math.PI) / 180) * FAN_RADIUS;
            return (
              <span
                key={index}
                data-slot="chart-marker-fan"
                className={cn(
                  "absolute start-0 top-0 flex transition-[translate,opacity,scale] duration-(--ok-dur-hover) motion-reduce:transition-none",
                  open ? "" : "invisible",
                )}
                style={{
                  translate: open ? `${x}px ${y}px` : "0px 0px",
                  opacity: open ? 1 : 0,
                  scale: open ? 1 : 0,
                  transitionDelay: open ? `${index * 40}ms` : "0ms",
                }}
              >
                <MarkerBadge item={item} size={size} />
              </span>
            );
          })
        : null}
    </span>
  );
}

/**
 * Round badges at dates, each joined to its date by a dashed line down to the axis. The markers of one day
 * share a badge with a count, which fans them out under the pointer. The keyboard reaches them through the
 * chart's one tab stop: moving to the point of a marker shows its title and description in the tooltip,
 * reads them out, and Enter runs `onClick`, or follows `href`.
 */
function ChartMarkers({ items, showLines = true, size = 28, animate = true }: ChartMarkersProps) {
  const { xScale, xValues, innerWidth, innerHeight, inline, box, ready, revealed, registerNotes } =
    useChart();
  const id = React.useId();
  const numbers = React.useMemo(() => xValues.map((value) => xNumber(value)), [xValues]);
  const rows = React.useMemo(
    () =>
      items.map((item) => (numbers.length > 0 ? nearestIndex(numbers, xNumber(item.date)) : -1)),
    [items, numbers],
  );
  React.useEffect(() => {
    registerNotes(
      id,
      items.flatMap((item, index) =>
        rows[index]! < 0
          ? []
          : [
              {
                index: rows[index]!,
                note: {
                  title: item.title,
                  description: item.description,
                  icon: item.icon,
                  content: item.content,
                  onActivate: actionOf(item),
                },
              },
            ],
      ),
    );
    return () => registerNotes(id, null);
  }, [registerNotes, id, items, rows]);
  if (!ready || !xScale) return null;
  const days = new Map<number, ChartMarker[]>();
  for (const item of items) {
    const day = dayOf(item.date);
    days.set(day, [...(days.get(day) ?? []), item]);
  }
  const placed = [...days.entries()].flatMap(([day, markers]) => {
    const x = xScale(markers[0]!.date as never);
    if (Number.isNaN(x) || x < 0 || x > innerWidth) return [];
    return [{ day, x, markers }];
  });
  const shown = revealed || !animate;
  return (
    <>
      {showLines ? (
        <ChartPortal slot="overlay">
          <g aria-hidden="true" data-slot="chart-marker-lines">
            {placed.map(({ day, x }) => (
              <line
                key={day}
                x1={x}
                x2={x}
                y1={size + 2}
                y2={innerHeight}
                stroke="var(--border-strong)"
                strokeOpacity={0.55}
                strokeDasharray="3 4"
              />
            ))}
          </g>
        </ChartPortal>
      ) : null}
      <ChartPortal slot="html">
        <div data-slot="chart-markers">
          {placed.map(({ day, x, markers }, index) => (
            <ChartAnchor key={day} inline={inline(x)} top={box.y + 2} align="center">
              <span
                className="flex transition-[opacity,scale] duration-(--ok-dur-slow) motion-reduce:transition-none"
                style={{
                  opacity: shown ? 1 : 0,
                  scale: shown ? 1 : 0.85,
                  transitionDelay: `${index * 100}ms`,
                }}
              >
                <MarkerStack markers={markers} size={size} />
              </span>
            </ChartAnchor>
          ))}
        </div>
      </ChartPortal>
    </>
  );
}

type ChartCalloutDirection =
  | "up-start"
  | "up-end"
  | "down-start"
  | "down-end"
  | "up"
  | "down"
  | "start"
  | "end";

type ChartCalloutProps = {
  /** The place of the point on the x axis: a date, a number, or a category. */
  x: Date | number | string;
  /** Its value on the y axis. The value of `dataKey` in the row at `x` by default. */
  y?: number;
  /** The series the point is on. */
  dataKey?: string;
  yAxisId?: string;
  /** What the label says. */
  label: string;
  /** Which way the leader runs from the point. `up-start` by default; start and end follow the page. */
  direction?: ChartCalloutDirection;
  /** The callout turns to the other side when its label would run past the edge of the plot. On by default. */
  flip?: boolean;
  /** The length of the leader in pixels. It is 28 by default. */
  length?: number;
  /** A level stretch at the end of the leader, before the label, in pixels. It is 0 by default. */
  shelf?: number;
  /** The shape at the point. `square` by default. */
  marker?: "square" | "circle" | "diamond" | "none";
  /** It is 7 by default. */
  markerSize?: number;
  /** A marker filled with its color instead of the background. */
  filled?: boolean;
  color?: string;
  labelColor?: string;
  /** It is 11 by default. */
  fontSize?: number;
  /** The monospaced face in a page read from left to right, and the font of the page in one read from right to left: a monospaced face has no Arabic letters. */
  fontFamily?: string;
  strokeDasharray?: string;
  className?: string;
};

const LABEL_GAP = 5;
// The width of a letter of a monospaced face as a share of its size, to tell whether a label fits.
const GLYPH_WIDTH = 0.62;

/** A label tied to one point by a leader line, with a marker on the point. */
function ChartCallout({
  x,
  y,
  dataKey,
  yAxisId = DEFAULT_Y_AXIS_ID,
  label,
  direction = "up-start",
  flip = true,
  length = 28,
  shelf = 0,
  marker = "square",
  markerSize = 7,
  filled = false,
  color = "var(--foreground)",
  labelColor,
  fontSize = 11,
  fontFamily,
  strokeDasharray,
  className,
}: ChartCalloutProps) {
  const chart = useChart();
  const { xValues, xScale, band, bandwidth, plotted, yScales, rtl, ready, revealed, hiddenKeys } =
    chart;
  if (!ready || (dataKey !== undefined && hiddenKeys.has(dataKey))) return null;
  // The row at `x`, and the pixel of `x`.
  let index: number;
  let px: number | undefined;
  if (typeof x === "string" && !xScale) {
    index = xValues.indexOf(x);
    const at = band?.(x);
    px = at === undefined ? undefined : at + bandwidth / 2;
  } else {
    const wanted = xNumber(typeof x === "string" ? new Date(x) : x);
    index = xValues.findIndex((value) => xNumber(value) === wanted);
    px = xScale ? xScale((typeof x === "string" ? new Date(x) : x) as never) : undefined;
  }
  const value = y ?? (dataKey === undefined ? undefined : plotted[dataKey]?.top[index]);
  const scale = yScales[yAxisId] ?? yScales[DEFAULT_Y_AXIS_ID];
  if (value === null || value === undefined || !scale || px === undefined) return null;
  const py = scale(value);
  if (!Number.isFinite(px) || !Number.isFinite(py) || px < 0 || px > chart.innerWidth) return null;

  const [vertical, horizontal] = direction.includes("-")
    ? (direction.split("-") as ["up" | "down", "start" | "end"])
    : direction === "up" || direction === "down"
      ? [direction, undefined]
      : [undefined, direction];
  const dy = vertical === "up" ? -1 : vertical === "down" ? 1 : 0;
  // Toward the end edge is right in an LTR page and left in an RTL one.
  let dx = horizontal === undefined ? 0 : (horizontal === "end" ? 1 : -1) * (rtl ? -1 : 1);
  const diagonal = dx !== 0 && dy !== 0;
  const run = diagonal ? length * Math.SQRT1_2 : length;
  const gap = marker === "none" ? 0 : markerSize / 2 + 2;
  const off = diagonal ? gap * Math.SQRT1_2 : gap;
  if (flip && dx !== 0) {
    const reach = off + run + shelf + LABEL_GAP + label.length * fontSize * GLYPH_WIDTH;
    const overLeft = px - reach < 0;
    const overRight = px + reach > chart.innerWidth;
    if (dx < 0 && overLeft && !overRight) dx = 1;
    else if (dx > 0 && overRight && !overLeft) dx = -1;
  }
  const sx = px + dx * off;
  const sy = py + dy * off;
  const ex = sx + dx * run;
  const ey = sy + dy * run;
  const lx = ex + dx * shelf;
  const points = dx === 0 ? `${sx},${sy} ${ex},${ey}` : `${sx},${sy} ${ex},${ey} ${lx},${ey}`;
  // Where the text hangs from its point: `start` is its right end when it is written from right to left.
  const anchor = dx === 0 ? "middle" : dx < 0 !== rtl ? "end" : "start";
  const shape = {
    fill: filled ? color : "var(--background)",
    stroke: color,
    strokeWidth: 1.5,
  };
  const half = markerSize / 2;
  return (
    <>
      {/* The drawing is hidden from a screen reader, so the words are written once more for it. */}
      <ChartPortal slot="html">
        <span className="sr-only">{label}</span>
      </ChartPortal>
      <ChartPortal slot="overlay">
        <g
          aria-hidden="true"
          data-slot="chart-callout"
          pointerEvents="none"
          className={cn(
            "transition-opacity duration-(--ok-dur-slow) motion-reduce:transition-none",
            className,
          )}
          opacity={revealed ? 1 : 0}
        >
          <polyline
            fill="none"
            points={points}
            stroke={color}
            strokeDasharray={strokeDasharray}
            strokeOpacity={0.7}
          />
          {marker === "circle" ? (
            <circle cx={px} cy={py} r={half} {...shape} />
          ) : marker === "diamond" ? (
            <path
              d={`M${px} ${py - half - 1}L${px + half + 1} ${py}L${px} ${py + half + 1}L${px - half - 1} ${py}Z`}
              {...shape}
            />
          ) : marker === "square" ? (
            <rect x={px - half} y={py - half} width={markerSize} height={markerSize} {...shape} />
          ) : null}
          <text
            data-slot="chart-callout-label"
            x={dx === 0 ? ex : lx + dx * LABEL_GAP}
            y={dx === 0 ? ey + dy * LABEL_GAP : ey}
            textAnchor={anchor}
            dominantBaseline={dx !== 0 ? "central" : dy < 0 ? "auto" : "hanging"}
            direction={rtl ? "rtl" : "ltr"}
            fill={labelColor ?? color}
            fontSize={fontSize}
            fontFamily={
              fontFamily ?? (rtl ? undefined : "var(--font-mono, ui-monospace, monospace)")
            }
          >
            {label}
          </text>
        </g>
      </ChartPortal>
    </>
  );
}

export { ChartCallout, ChartMarkers, useActiveMarkers };
export type { ChartCalloutDirection, ChartCalloutProps, ChartMarker, ChartMarkersProps };
