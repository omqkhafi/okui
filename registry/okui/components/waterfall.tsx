// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Waterfall as WaterfallPrimitive,
  WaterfallAxis as WaterfallAxisPrimitive,
  WaterfallBar as WaterfallBarPrimitive,
  WaterfallCell as WaterfallCellPrimitive,
  WaterfallColumnHeader as WaterfallColumnHeaderPrimitive,
  WaterfallHeaderRow as WaterfallHeaderRowPrimitive,
  WaterfallIndicator as WaterfallIndicatorPrimitive,
  WaterfallMark as WaterfallMarkPrimitive,
  WaterfallRow as WaterfallRowPrimitive,
  WaterfallRowHeader as WaterfallRowHeaderPrimitive,
  WaterfallTick as WaterfallTickPrimitive,
  visibleWaterfallRows,
  type WaterfallDataItem,
  type WaterfallRowState,
} from "@ui-sdk/react/waterfall";
import { LazyMotion, MotionConfig, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { Skeleton } from "@/components/okui/skeleton";
import { useMessages } from "@/hooks/okui/use-messages";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { DURATION, EASE_OUT } from "@/lib/okui/motion";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// A size sets the height of a row, a rung of the control ladder. The pixel value is the same height,
// for a list that places its rows by offset (`virtualized`). Class names are written out in full,
// since Tailwind finds classes by reading the source.
//
// Component tokens (the defaults are `ok-waterfall` in foundation.css, and any can be set in a class):
//   --ok-waterfall-row     the height of a row, set by the size
//   --ok-waterfall-head    the height of the header row, the control ladder's xl
//   --ok-waterfall-cols    the grid tracks of every row, one for each cell
//   --ok-waterfall-min     the narrowest the grid gets before the frame scrolls
//   --ok-waterfall-pad     the space before the first cell of a row
//   --ok-waterfall-indent  how far each level of children moves in
//   --ok-waterfall-icon    the side of the indicator and the icon
//   --ok-waterfall-reach   how far a mark's line runs down from the header
const SIZE = {
  sm: { px: 28, className: "text-xs [--ok-waterfall-row:var(--ok-control-sm)]" },
  default: { px: 36, className: "text-sm [--ok-waterfall-row:var(--ok-control-lg)]" },
  lg: { px: 48, className: "text-base [--ok-waterfall-row:var(--ok-control-2xl)]" },
} as const;

/** The height of the header row, in pixels, for a virtualized list that places rows below it. */
const HEAD_PX = 40;

type Size = keyof typeof SIZE;

/** The colors a bar can take. `default` is the primary color of the theme. */
type WaterfallTone = "default" | "success" | "warning" | "danger" | "info" | "muted";

const TONE: Record<WaterfallTone, string> = {
  default: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  info: "bg-info",
  muted: "bg-(--ok-fill-strong)",
};

/** One span of the `items` shorthand: the data of the UI SDK waterfall, and what OKUI draws with it. */
type WaterfallNode = Omit<WaterfallDataItem, "children"> & {
  /** The color of the bar. */
  tone?: WaterfallTone;
  /** An icon before the label. It is decoration: the label is the name. */
  icon?: React.ReactNode;
  children?: WaterfallNode[];
};

/** An extra column of the `items` shorthand, between the name and the time axis. */
type WaterfallColumn = {
  /** Identifies the column. */
  id: string;
  /** The header of the column. */
  header?: React.ReactNode;
  /** The name of the column for a screen reader, when `header` is not text. */
  "aria-label"?: string;
  /** What the column shows for a span. */
  cell: (item: WaterfallNode) => React.ReactNode;
  /** The width of the column as a CSS grid track, such as `5rem`. Default `minmax(4.5rem, auto)`. */
  width?: string;
  /** Which side the content sits on. Default `start`. */
  align?: "start" | "end";
};

/** A moment drawn across every row, such as DOMContentLoaded. */
type WaterfallMarkData = {
  time: number;
  label?: React.ReactNode;
};

type Details = { canceled: boolean; source: Parameters<typeof feedbackSource>[0] };

type WaterfallContextValue = {
  size: Size;
  virtual: boolean;
  animate: boolean;
  columns: WaterfallColumn[];
};

const WaterfallContext = React.createContext<WaterfallContextValue>({
  size: "default",
  virtual: false,
  animate: true,
  columns: [],
});

const ROOT =
  "group/waterfall ok-waterfall ok-text relative block w-full min-w-(--ok-waterfall-min) overflow-clip outline-transparent";

// A raised surface: the card's fill and its soft shadow, no border (high contrast gets one back).
const FRAME =
  "relative w-full min-w-0 overflow-auto rounded-(--ok-radius-surface) bg-card text-card-foreground shadow-md forced-colors:border";

type WaterfallProps = Omit<
  React.ComponentProps<typeof WaterfallPrimitive>,
  "className" | "render" | "items"
> & {
  /** Added to the time grid (the `treegrid`). */
  className?: string;
  /** Added to the frame around it, which carries the border, the radius and the scroll. */
  frameClassName?: string;
  /**
   * Draws the border, the radius and the scroll around the grid. Turn it off when you place the
   * grid in a scroller of your own, as a list that virtualizes its rows by hand does.
   */
  frame?: boolean;
  /**
   * The spans, from the UI SDK: each a `value`, a `label`, a `start` and a `duration` in
   * milliseconds, and the spans it started as `children`. OKUI adds `tone` and `icon`. Without
   * children, the waterfall draws a header, a row for every span and a bar.
   */
  items: WaterfallNode[];
  /** The height of a row, its text and its bar: `sm`, `default` or `lg`. */
  size?: Size;
  /** Extra columns between the name and the time axis. */
  columns?: WaterfallColumn[];
  /** Shows the header row, with the axis. Default `true`. */
  header?: boolean;
  /** The header of the name column. Default "Name" in the language. */
  nameHeader?: React.ReactNode;
  /** The name of the time column for a screen reader. Default "Timeline" in the language. */
  timelineLabel?: string;
  /** The width of the name column as a CSS grid track. Default `minmax(9rem, 16rem)`. */
  nameWidth?: string;
  /** Moments drawn across every row, in milliseconds. */
  marks?: WaterfallMarkData[];
  /** The most ticks the axis shows. Ticks fall on round times, so it may show fewer. */
  maxTicks?: number;
  /**
   * Renders only the rows in view, so a trace of thousands of spans stays light. The rows are
   * placed by offset in a scroller of `height`, and the whole hierarchy is still reported to a
   * screen reader. The open spans are kept in state for you, or in `expanded`.
   */
  virtualized?: boolean;
  /** With `virtualized`, the height of the scroller in pixels. Default `320`. */
  height?: number;
  /** With `virtualized`, how many rows outside the view stay rendered. Default `4`. */
  overscan?: number;
  /** Shows placeholders in place of the rows, and tells a screen reader it is loading. */
  loading?: boolean;
  /** How many placeholder rows `loading` draws. Default `5`. */
  loadingRows?: number;
  /** What an empty waterfall shows. Default "There are no spans to show." in the language. */
  empty?: React.ReactNode;
  /** Grows each bar in from its start when it first shows, and stands still under reduced motion. Default `true`. */
  animate?: boolean;
};

/**
 * A trace, or a page's requests, as bars on a shared time axis, with spans that expand to show
 * what they started. It is a WAI-ARIA treegrid, so it has one tab stop and the arrow keys walk the
 * spans: Down and Up between rows, Right and Left open and close a span or move through its cells
 * (they swap in an RTL page), Home and End to the ends, and typing a name moves to the next span
 * that starts with it. Every bar tells a screen reader when its span starts and how long it lasts.
 *
 * Pass `items` and it draws the rows itself; pass children, built from `WaterfallRow`,
 * `WaterfallRowHeader`, `WaterfallCell` and `WaterfallBar`, to lay them out yourself. Selection,
 * open spans and the zoomed `range` are each uncontrolled, controlled or driven from anywhere with
 * a controller. It is built on the Waterfall of UI SDK.
 */
function Waterfall({
  className,
  frameClassName,
  frame = true,
  size = "default",
  items,
  columns,
  header = true,
  nameHeader,
  timelineLabel,
  nameWidth,
  marks,
  maxTicks,
  virtualized = false,
  height = 320,
  overscan = 4,
  loading = false,
  loadingRows = 5,
  empty,
  animate = true,
  children,
  style,
  getBarLabel,
  expanded,
  defaultExpanded,
  onExpandedChange,
  onValueChange,
  onHighlight,
  ...props
}: WaterfallProps) {
  const text = useMessages();
  const emit = useFeedback();
  const reduced = useReducedMotion() ?? false;
  const named = "aria-label" in props || "aria-labelledby" in props;
  React.useEffect(() => {
    if (!named) warnOnce("waterfallNeedsName");
  }, [named]);

  const scroller = React.useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = React.useState(0);

  // The open spans before a change, to tell an opening from a closing. A list that renders only
  // the rows in view needs the open spans itself, so it keeps them when they are not controlled.
  const [own, setOwn] = React.useState<string[]>(defaultExpanded ?? []);
  const open = expanded ?? own;
  const before = React.useRef<string[]>(open);
  React.useEffect(() => {
    before.current = open;
  }, [open]);

  const handleExpanded: NonNullable<WaterfallProps["onExpandedChange"]> = (next, details) => {
    const was = before.current;
    onExpandedChange?.(next, details);
    if (details.canceled) return;
    if (expanded === undefined) setOwn(next);
    const source = feedbackSource(details.source);
    if (source) emit(next.length < was.length ? "close" : "open", { source });
  };

  const handleValue = ((value: never, details: Details) => {
    (onValueChange as ((value: never, details: Details) => void) | undefined)?.(value, details);
    const source = feedbackSource(details.source);
    if (source && !details.canceled) emit("select", { source });
  }) as unknown as NonNullable<WaterfallProps["onValueChange"]>;

  const rowPx = SIZE[size].px;
  const headPx = header ? HEAD_PX : 0;
  const rows = React.useMemo(
    () => (virtualized ? visibleWaterfallRows(items, open) : []),
    [virtualized, items, open],
  );

  const handleHighlight: NonNullable<WaterfallProps["onHighlight"]> = (value, details) => {
    onHighlight?.(value, details);
    const el = scroller.current;
    if (!virtualized || !el) return;
    const top = details.index * rowPx;
    if (top < el.scrollTop) el.scrollTop = top;
    else if (top + rowPx + headPx > el.scrollTop + el.clientHeight) {
      el.scrollTop = top + rowPx + headPx - el.clientHeight;
    }
    setScrollTop(el.scrollTop);
  };

  const context = React.useMemo<WaterfallContextValue>(
    () => ({
      size,
      virtual: virtualized,
      animate: animate && !reduced && !virtualized,
      columns: columns ?? [],
    }),
    [size, virtualized, animate, reduced, columns],
  );

  const track = [
    nameWidth ?? "minmax(8rem,12rem)",
    ...(columns ?? []).map((column) => column.width ?? "minmax(4.5rem,auto)"),
    "minmax(14rem,1fr)",
  ].join(" ");

  const wrap = (content: React.ReactNode) => {
    const inner = (
      <WaterfallContext value={context}>
        <LazyMotion features={domAnimation}>
          <MotionConfig reducedMotion="user">{content}</MotionConfig>
        </LazyMotion>
      </WaterfallContext>
    );
    return frame ? (
      <div
        ref={scroller}
        data-slot="waterfall-frame"
        onScroll={virtualized ? (event) => setScrollTop(event.currentTarget.scrollTop) : undefined}
        style={virtualized ? { maxHeight: height } : undefined}
        className={cn(FRAME, frameClassName)}
      >
        {inner}
      </div>
    ) : (
      inner
    );
  };

  if (loading) {
    return wrap(
      <WaterfallPlaceholder
        rows={loadingRows}
        size={size}
        columns={columns ?? []}
        template={track}
        header={header}
      />,
    );
  }
  if (items.length === 0) {
    return wrap(
      <div
        role="status"
        data-slot="waterfall-empty"
        className="flex min-h-28 items-center justify-center p-6 text-center text-sm text-muted-foreground"
      >
        {empty ?? text.waterfallEmpty}
      </div>,
    );
  }

  // The scroller is `maxHeight`, and the grid is as tall as every row, so a row placed by offset
  // sits where it would in the full list.
  const virtualStyle: React.CSSProperties | undefined = virtualized
    ? { height: headPx + rows.length * rowPx }
    : undefined;
  const start = Math.max(0, Math.floor(scrollTop / rowPx) - overscan);
  const end = Math.min(rows.length, Math.ceil((scrollTop + height) / rowPx) + overscan);

  return wrap(
    <WaterfallPrimitive
      data-size={size}
      className={cn(ROOT, SIZE[size].className, className)}
      items={items}
      getBarLabel={
        getBarLabel ?? ((_item, time) => text.waterfallBarLabel(time.start, time.duration))
      }
      expanded={virtualized ? open : expanded}
      defaultExpanded={virtualized ? undefined : defaultExpanded}
      onExpandedChange={handleExpanded}
      onValueChange={handleValue}
      onHighlight={handleHighlight}
      aria-rowcount={virtualized ? rows.length + (header ? 1 : 0) : undefined}
      style={{
        // A layout of your own sets its columns in a class, so only the shorthand writes them.
        ...(children === undefined || columns || nameWidth
          ? { ["--ok-waterfall-cols" as string]: track }
          : {}),
        ...virtualStyle,
        ...style,
      }}
      {...(props as object)}
    >
      {children ?? (
        <>
          {header ? (
            <WaterfallHeaderRow aria-rowindex={virtualized ? 1 : undefined}>
              <WaterfallColumnHeader>{nameHeader ?? text.waterfallName}</WaterfallColumnHeader>
              {(columns ?? []).map((column) => (
                <WaterfallColumnHeader
                  key={column.id}
                  aria-label={column["aria-label"]}
                  className={column.align === "end" ? "justify-end" : undefined}
                >
                  {column.header}
                </WaterfallColumnHeader>
              ))}
              <WaterfallColumnHeader aria-label={timelineLabel ?? text.waterfallTimeline}>
                {/* The axis is not read and a header needs text of its own. */}
                <span className="sr-only">{timelineLabel ?? text.waterfallTimeline}</span>
                <WaterfallAxis maxTicks={maxTicks ?? 5} />
                {(marks ?? []).map((mark) => (
                  <WaterfallMark key={mark.time} time={mark.time}>
                    {mark.label}
                  </WaterfallMark>
                ))}
              </WaterfallColumnHeader>
            </WaterfallHeaderRow>
          ) : null}
          {virtualized ? (
            rows
              .slice(start, end)
              .map(({ item, index }) => (
                <WaterfallNodeRow
                  key={item.value}
                  item={item as WaterfallNode}
                  aria-rowindex={index + 1 + (header ? 1 : 0)}
                  className="absolute inset-x-0"
                  style={{ top: headPx + index * rowPx }}
                />
              ))
          ) : (
            <WaterfallRows items={items} />
          )}
        </>
      )}
    </WaterfallPrimitive>,
  );
}

type PartProps<T extends React.ElementType> = Omit<React.ComponentProps<T>, "className"> & {
  className?: string;
};

// The header is as tall as two lines of small text: the ticks sit at its foot and a mark's label
// at its head. It stays at the top of the frame while the rows scroll under it.
const HEADER_ROW =
  "sticky top-0 z-(--ok-z-sticky) grid h-(--ok-waterfall-head) grid-cols-(--ok-waterfall-cols) border-b border-border bg-card";

/** The row of column headers, above the rows. It stays at the top while the rows scroll. */
function WaterfallHeaderRow({
  className,
  ...props
}: PartProps<typeof WaterfallHeaderRowPrimitive>) {
  return <WaterfallHeaderRowPrimitive className={cn(HEADER_ROW, className)} {...props} />;
}

const COLUMN_HEADER = [
  "relative flex min-w-0 items-center px-2 text-xs font-medium text-muted-foreground",
  "first:ps-(--ok-waterfall-pad)",
].join(" ");

/** A column's header, like "Name" or "Timeline". The one over the axis holds the axis and the marks. */
function WaterfallColumnHeader({
  className,
  ...props
}: PartProps<typeof WaterfallColumnHeaderPrimitive>) {
  return <WaterfallColumnHeaderPrimitive className={cn(COLUMN_HEADER, className)} {...props} />;
}

type WaterfallAxisProps = Omit<React.ComponentProps<typeof WaterfallAxisPrimitive>, "className"> & {
  className?: string;
};

/**
 * The ruler of round times above the bars, hidden from screen readers, who hear each bar's own
 * times instead. Without children it draws a tick at each round time; a function of its `ticks`
 * draws ticks of your own.
 */
function WaterfallAxis({ className, children, ...props }: WaterfallAxisProps) {
  return (
    <WaterfallAxisPrimitive className={cn("absolute inset-0", className)} {...props}>
      {children ??
        (({ ticks }: { ticks: { time: number }[] }) =>
          ticks.map((tick) => <WaterfallTick key={tick.time} time={tick.time} />))}
    </WaterfallAxisPrimitive>
  );
}

// A tick is a line the height of the header with its time at the foot, after the line. Past four
// fifths of the axis the time sits before the line instead, so the last tick never leaves the
// column. Both sides are logical, so they swap in an RTL page.
const TICK_BASE =
  "pointer-events-none absolute inset-y-0 flex items-end pb-1 text-xs leading-none whitespace-nowrap text-muted-foreground tabular-nums";
const TICK_AFTER = "start-(--waterfall-tick) border-s border-border ps-1";
const TICK_BEFORE = "end-[calc(100%-var(--waterfall-tick))] border-e border-border pe-1";
const FLIP_AT = 80;
// A label is wider than a time, so a mark turns its label around sooner.
const MARK_FLIP_AT = 50;

/** One time on the axis, placed by `--waterfall-tick`. Without children it shows the time. */
function WaterfallTick({ className, ...props }: PartProps<typeof WaterfallTickPrimitive>) {
  return (
    <WaterfallTickPrimitive
      className={(state: { position: number }) =>
        cn(TICK_BASE, state.position > FLIP_AT ? TICK_BEFORE : TICK_AFTER, className)
      }
      {...props}
    />
  );
}

const MARK_BASE =
  "pointer-events-none absolute inset-y-0 z-(--ok-z-raised) flex items-start pt-0.5 text-xs leading-3 font-medium whitespace-nowrap text-info data-outside:hidden forced-colors:text-[CanvasText]";
// The line goes down from the header across every row; the grid clips it where the rows end.
const MARK_LINE =
  "before:pointer-events-none before:absolute before:top-0 before:h-(--ok-waterfall-reach) before:w-px before:bg-info/60 forced-colors:before:bg-[CanvasText]";
const MARK_AFTER = "start-(--waterfall-mark) ps-1 before:start-0";
const MARK_BEFORE = "end-[calc(100%-var(--waterfall-mark))] pe-1 before:end-0";

/**
 * A moment across every row, like DOMContentLoaded, placed by `--waterfall-mark`. Its children are
 * the label at the head of the line. It is hidden while its time is outside the zoomed range.
 */
function WaterfallMark({ className, ...props }: PartProps<typeof WaterfallMarkPrimitive>) {
  return (
    <WaterfallMarkPrimitive
      className={(state: { position: number }) =>
        cn(
          MARK_BASE,
          MARK_LINE,
          state.position > MARK_FLIP_AT ? MARK_BEFORE : MARK_AFTER,
          className,
        )
      }
      {...props}
    />
  );
}

const ROW = [
  "group/waterfall-row relative grid h-(--ok-waterfall-row) grid-cols-(--ok-waterfall-cols) cursor-pointer border-b border-border/60 outline-transparent select-none",
  "pointer-coarse:min-h-(--ok-hit-min)",
  "transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
  // Selection is a mark first: a bar at the start of the row, with a deeper fill and a heavier label.
  "hover:bg-(--ok-fill-1) data-selected:bg-(--ok-fill-2) data-selected:font-medium",
  "data-selected:before:pointer-events-none data-selected:before:absolute data-selected:before:inset-y-0 data-selected:before:start-0 data-selected:before:w-0.5 data-selected:before:bg-primary",
  "focus-visible:outline-solid focus-visible:outline-(length:--ok-ring-width) focus-visible:outline-(--ok-ring-color) focus-visible:-outline-offset-2",
  "forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText] forced-colors:data-selected:before:bg-[HighlightText]",
].join(" ");

// A list that places its rows by offset has a fixed row, so the touch minimum would overlap them.
const ROW_VIRTUAL = "pointer-coarse:min-h-0";

/**
 * One span's row. Give it the `value` of the span; it sets `--waterfall-start` and
 * `--waterfall-size` for its bar and `--waterfall-level` for the indent of its header. Pressing it,
 * or Enter or Space on it, selects it. A row inside a collapsed span is hidden.
 */
function WaterfallRow({ className, ...props }: PartProps<typeof WaterfallRowPrimitive>) {
  const { virtual } = React.useContext(WaterfallContext);
  return (
    <WaterfallRowPrimitive className={cn(ROW, virtual && ROW_VIRTUAL, className)} {...props} />
  );
}

const CELL_FOCUS =
  "outline-transparent focus-visible:outline-solid focus-visible:outline-(length:--ok-ring-width) focus-visible:outline-(--ok-ring-color) focus-visible:-outline-offset-2";

const ROW_HEADER = [
  "flex min-w-0 items-center gap-1.5 pe-2 text-foreground",
  "ps-[calc(var(--ok-waterfall-pad)+(var(--waterfall-level)-1)*var(--ok-waterfall-indent))]",
  CELL_FOCUS,
].join(" ");

/**
 * The cell that names the span, which a screen reader repeats as focus moves down a column. Put
 * the indicator and the span's label in it; it indents by the span's level.
 */
function WaterfallRowHeader({
  className,
  ...props
}: PartProps<typeof WaterfallRowHeaderPrimitive>) {
  return <WaterfallRowHeaderPrimitive className={cn(ROW_HEADER, className)} {...props} />;
}

type WaterfallIndicatorProps = Omit<
  React.ComponentProps<typeof WaterfallIndicatorPrimitive>,
  "className" | "children"
> & {
  className?: string;
  children?: React.ReactNode | ((state: WaterfallRowState) => React.ReactNode);
};

// The arrow is drawn pointing down and turned to the start side while the span is closed, so one
// glyph serves both directions. The quarter turn is a transition that reduced motion removes.
const INDICATOR = [
  "group/waterfall-indicator relative flex size-(--ok-waterfall-icon) shrink-0 items-center justify-center text-muted-foreground",
  "pointer-coarse:before:absolute pointer-coarse:before:-inset-3",
].join(" ");

const CHEVRON =
  "size-full -rotate-90 transition-transform duration-(--ok-dur-menu) ease-(--ok-ease-out) group-data-expanded/waterfall-indicator:rotate-0 rtl:rotate-90 rtl:group-data-expanded/waterfall-indicator:rotate-0 motion-reduce:transition-none";

/**
 * The arrow that opens and closes a span with children. Pressing it never selects the span. The
 * arrow turns, and stands still under reduced motion. It is decoration: the row says whether it is
 * expanded.
 */
function WaterfallIndicator({ className, children, ...props }: WaterfallIndicatorProps) {
  return (
    <WaterfallIndicatorPrimitive className={cn(INDICATOR, className)} {...props}>
      {(state: WaterfallRowState) =>
        children !== undefined ? (
          typeof children === "function" ? (
            children(state)
          ) : (
            children
          )
        ) : (
          <Icon icon={ChevronDownIcon} className={CHEVRON} />
        )
      }
    </WaterfallIndicatorPrimitive>
  );
}

/** The text of a span's row. It is cut with an ellipsis when it is too long. */
function WaterfallLabel({ className, children, ...props }: React.ComponentProps<"span">) {
  // A name such as "/checkout" or "db.query" is Latin in an Arabic page. Isolating it keeps its
  // slash and dots where they belong, while the cell still aligns to the start of the page.
  return (
    <span
      data-slot="waterfall-label"
      className={cn("min-w-0 flex-1 truncate", className)}
      {...props}
    >
      <bdi>{children}</bdi>
    </span>
  );
}

const CELL = ["flex min-w-0 items-center px-2 text-muted-foreground", CELL_FOCUS].join(" ");

/** A column of your own, like a status or a size. It is a cell of the row a screen reader can reach. */
function WaterfallCell({ className, ...props }: PartProps<typeof WaterfallCellPrimitive>) {
  return <WaterfallCellPrimitive className={cn(CELL, className)} {...props} />;
}

type WaterfallBarProps = Omit<
  React.ComponentProps<typeof WaterfallBarPrimitive>,
  "className" | "children"
> & {
  className?: string;
  children?: React.ReactNode | ((state: WaterfallRowState) => React.ReactNode);
  /** The color of the bar. */
  tone?: WaterfallTone;
  /** Seconds before the bar grows in. Default: a little more for each level, so a trace unfolds. */
  delay?: number;
};

const BAR = ["relative min-w-0", CELL_FOCUS].join(" ");

// The bar is placed by the variables of its row, so a change of range moves and stretches it with
// a transition and no layout in JavaScript. It keeps two pixels at least, so a very short span is
// still seen, and takes the radius of a control at its smallest size.
const FILL = [
  "absolute inset-y-2 start-(--waterfall-start) w-(--waterfall-size) min-w-0.5 rounded-(--ok-radius-control-xs)",
  "origin-left rtl:origin-right",
  "transition-[inset-inline-start,width] duration-(--ok-dur-menu) ease-(--ok-ease-out) motion-reduce:transition-none",
  "group-data-branch/waterfall-row:opacity-70 group-data-selected/waterfall-row:opacity-100 forced-colors:bg-[CanvasText]",
].join(" ");

/**
 * The cell on the time axis. It draws the span as a bar and a screen reader hears when the span
 * starts and how long it lasts. A `tone` colors it; children are drawn over it, such as a label.
 * The bar grows in from its start when it first shows, and does not under reduced motion.
 */
function WaterfallBar({
  className,
  children,
  tone = "default",
  delay,
  ...props
}: WaterfallBarProps) {
  const { animate } = React.useContext(WaterfallContext);
  return (
    <WaterfallBarPrimitive className={cn(BAR, className)} {...props}>
      {(state: WaterfallRowState) => (
        <>
          {animate ? (
            <m.span
              data-slot="waterfall-fill"
              data-tone={tone}
              aria-hidden="true"
              className={cn(FILL, TONE[tone])}
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{
                duration: DURATION.modal,
                ease: EASE_OUT,
                delay: delay ?? Math.min(state.level - 1, 6) * 0.06,
              }}
            />
          ) : (
            <span
              data-slot="waterfall-fill"
              data-tone={tone}
              aria-hidden="true"
              className={cn(FILL, TONE[tone])}
            />
          )}
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </WaterfallBarPrimitive>
  );
}

type WaterfallNodeRowProps = Omit<
  React.ComponentProps<typeof WaterfallRow>,
  "value" | "children"
> & {
  item: WaterfallNode;
};

/** The row the `items` shorthand draws for one span: its arrow, icon and label, the extra columns and its bar. */
function WaterfallNodeRow({ item, ...props }: WaterfallNodeRowProps) {
  const { columns } = React.useContext(WaterfallContext);
  return (
    <WaterfallRow value={item.value} {...props}>
      <WaterfallRowHeader>
        {item.children ? (
          <WaterfallIndicator />
        ) : (
          <span aria-hidden="true" className="size-(--ok-waterfall-icon) shrink-0" />
        )}
        {item.icon ? (
          <span
            data-slot="waterfall-icon"
            aria-hidden="true"
            className="flex size-(--ok-waterfall-icon) shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-full"
          >
            {item.icon}
          </span>
        ) : null}
        <WaterfallLabel>{item.label}</WaterfallLabel>
      </WaterfallRowHeader>
      {columns.map((column) => (
        <WaterfallCell
          key={column.id}
          className={column.align === "end" ? "justify-end" : undefined}
        >
          {column.cell(item)}
        </WaterfallCell>
      ))}
      <WaterfallBar tone={item.tone} />
    </WaterfallRow>
  );
}

/**
 * Draws every span as a row, whether its parent is open or not: the waterfall hides the rows
 * inside a collapsed span, so `expanded` can stay uncontrolled. It is what `items` on the
 * waterfall uses, and it is there for a layout that keeps OKUI's rows.
 */
function WaterfallRows({ items }: { items: WaterfallNode[] }) {
  return items.map((item) => (
    <React.Fragment key={item.value}>
      <WaterfallNodeRow item={item} />
      {item.children ? <WaterfallRows items={item.children} /> : null}
    </React.Fragment>
  ));
}

// Where each placeholder bar starts and how long it is, as a share of the axis, so the rows do
// not look like one pattern. They start at the start side in both directions.
const PLACEHOLDER = [
  { name: "w-28", start: "0%", size: "30%" },
  { name: "w-20", start: "8%", size: "24%" },
  { name: "w-32", start: "20%", size: "46%" },
  { name: "w-24", start: "34%", size: "20%" },
  { name: "w-28", start: "58%", size: "30%" },
  { name: "w-20", start: "66%", size: "26%" },
];

function WaterfallPlaceholder({
  rows,
  size,
  columns,
  template,
  header,
}: {
  rows: number;
  size: Size;
  columns: WaterfallColumn[];
  template: string;
  header: boolean;
}) {
  const text = useMessages();
  return (
    <div
      role="status"
      aria-busy="true"
      data-slot="waterfall-loading"
      className={cn("ok-waterfall block min-w-(--ok-waterfall-min)", SIZE[size].className)}
      style={{ ["--ok-waterfall-cols" as string]: template }}
    >
      <span className="sr-only">{text.loading}</span>
      {header ? (
        <div
          aria-hidden="true"
          className="grid h-(--ok-waterfall-head) grid-cols-(--ok-waterfall-cols) items-center border-b border-border px-2"
        >
          <Skeleton className="h-3 w-16" />
        </div>
      ) : null}
      {Array.from({ length: rows }, (_, index) => {
        const shape = PLACEHOLDER[index % PLACEHOLDER.length]!;
        return (
          <div
            key={index}
            aria-hidden="true"
            className="grid h-(--ok-waterfall-row) grid-cols-(--ok-waterfall-cols) items-center border-b border-border/60 last:border-b-0"
          >
            <div className="px-2 ps-(--ok-waterfall-pad)">
              <Skeleton className={cn("h-3 max-w-full", shape.name)} />
            </div>
            {columns.map((column) => (
              <div key={column.id} className="px-2">
                <Skeleton className="h-3 w-10" />
              </div>
            ))}
            <div className="relative h-full">
              <Skeleton
                className="absolute inset-y-2 start-(--start) w-(--size) rounded-(--ok-radius-control-xs)"
                style={{ ["--start" as string]: shape.start, ["--size" as string]: shape.size }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** The first start and the last end of the spans, in milliseconds: the range the axis shows by default. */
function waterfallExtent(items: readonly WaterfallDataItem[]): [number, number] {
  let start = Infinity;
  let end = -Infinity;
  const visit = (list: readonly WaterfallDataItem[]) => {
    for (const item of list) {
      start = Math.min(start, item.start);
      end = Math.max(end, item.start + Math.max(0, item.duration));
      if (item.children) visit(item.children);
    }
  };
  visit(items);
  return Number.isFinite(start) ? [start, end] : [0, 0];
}

type Range = [number, number];

/**
 * The range after zooming by `factor` (below 1 zooms in, above 1 out), kept inside `bounds`. The
 * time at `anchor` stays where it is on the axis, and the middle of the range is the default, so a
 * wheel or a pinch can zoom about the pointer.
 */
function zoomWaterfallRange(range: Range, bounds: Range, factor: number, anchor?: number): Range {
  const full = bounds[1] - bounds[0];
  if (!(full > 0)) return bounds;
  const now = range[1] - range[0];
  const span = Math.min(full, Math.max(now * factor, full / 1000));
  const at = Math.min(Math.max(anchor ?? (range[0] + range[1]) / 2, range[0]), range[1]);
  const share = now > 0 ? (at - range[0]) / now : 0.5;
  const from = Math.min(Math.max(bounds[0], at - share * span), bounds[1] - span);
  return [from, from + span];
}

/** The range moved by `by` milliseconds, stopped at `bounds` and with its length kept. */
function panWaterfallRange(range: Range, bounds: Range, by: number): Range {
  const span = range[1] - range[0];
  const from = Math.min(Math.max(bounds[0], range[0] + by), Math.max(bounds[0], bounds[1] - span));
  return [from, from + span];
}

export {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallLabel,
  WaterfallMark,
  WaterfallNodeRow,
  WaterfallRow,
  WaterfallRowHeader,
  WaterfallRows,
  WaterfallTick,
  panWaterfallRange,
  waterfallExtent,
  zoomWaterfallRange,
};
export { createWaterfallController, visibleWaterfallRows } from "@ui-sdk/react/waterfall";
export type {
  WaterfallApi,
  WaterfallBarLabelDetails,
  WaterfallController,
  WaterfallData,
  WaterfallDataItem,
  WaterfallDataRow,
  WaterfallExpandedChangeReason,
  WaterfallRowState,
  WaterfallTickData,
  WaterfallValueChangeReason,
} from "@ui-sdk/react/waterfall";
export type {
  WaterfallAxisProps,
  WaterfallBarProps,
  WaterfallColumn,
  WaterfallIndicatorProps,
  WaterfallMarkData,
  WaterfallNode,
  WaterfallProps,
  WaterfallTone,
};
