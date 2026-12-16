// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Timeline as TimelinePrimitive,
  TimelineConnector as TimelineConnectorPrimitive,
  TimelineDescription as TimelineDescriptionPrimitive,
  TimelineItem as TimelineItemPrimitive,
  TimelineMarker as TimelineMarkerPrimitive,
  TimelineTime as TimelineTimePrimitive,
  TimelineTitle as TimelineTitlePrimitive,
  createTimelineController,
  type TimelineStatus,
} from "@ui-sdk/react/timeline";
import { LazyMotion, MotionConfig, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { DURATION, EASE_OUT } from "@/lib/okui/motion";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// Component tokens (rule 13), set on the root and on each item, read by the parts:
//
//   --ok-timeline-marker       the box of a marker: a size of the badge or avatar ladder
//   --ok-timeline-icon         the icon inside it, five eighths of the box
//   --ok-timeline-gap          the space between two events along the line
//   --ok-timeline-marker-col   the column of the marker, and --ok-timeline-marker-row its row
//   --ok-timeline-content-col  the column of the title, the time and the description
//   --ok-timeline-side         the first of the three rows of an event's content: above the line or below
//   --ok-timeline-line         where the line runs, from the start of the item
//
// The markers are discs told apart by their fill (a step of `--ok-fill-*`, or the primary color
// once the event is done), and the line is the border token. Class names are written out in full,
// since Tailwind finds classes by reading the source.
const SIZE = {
  sm: "[--ok-timeline-marker:var(--ok-badge-sm)]",
  default: "[--ok-timeline-marker:var(--ok-badge-lg)]",
  lg: "[--ok-timeline-marker:var(--ok-avatar-md)]",
} as const;

type Size = keyof typeof SIZE;
type Align = "start" | "end" | "alternate";
type Orientation = "vertical" | "horizontal";

type Layout = { orientation: Orientation; align: Align };

const LayoutContext = React.createContext<Layout>({ orientation: "vertical", align: "start" });

type ItemState = { status?: TimelineStatus; statusLabel?: string | false };

const ItemContext = React.createContext<ItemState>({});

// Whether the events come in on their own, which the root decides.
const AnimatedContext = React.createContext(false);

// A vertical timeline is a stack of items. A horizontal one is a row of columns that share seven
// rows: three above the line, the line, three below. An item takes the rows on its side (the
// title, the time and the description), so the markers of every item sit on one line.
const ROOT = {
  vertical:
    "group/timeline ok-text ok-step-sm flex min-w-0 flex-col [--ok-timeline-icon:calc(var(--ok-timeline-marker)*0.625)] [--ok-timeline-gap:var(--ok-space-stack-xl)]",
  horizontal: [
    "group/timeline ok-text ok-step-sm -m-1 grid min-w-0 grid-flow-col auto-cols-[minmax(10rem,1fr)] p-1",
    "grid-rows-[auto_auto_auto_auto_auto_auto_auto] overflow-x-auto [--ok-timeline-icon:calc(var(--ok-timeline-marker)*0.625)] [--ok-timeline-gap:var(--ok-space-stack-xl)]",
  ].join(" "),
} as const;

// Where the marker and the content sit, by where the line runs. In alternate, the content takes
// the end side of the line on the first event and the start side on the next, and so on.
const ITEM = {
  vertical: {
    start: [
      "grid-cols-[var(--ok-timeline-marker)_minmax(0,1fr)]",
      "[--ok-timeline-marker-col:1] [--ok-timeline-content-col:2] [--ok-timeline-line:calc(var(--ok-timeline-marker)/2)]",
    ].join(" "),
    end: [
      "grid-cols-[minmax(0,1fr)_var(--ok-timeline-marker)] text-end",
      "[--ok-timeline-marker-col:2] [--ok-timeline-content-col:1]",
      "[--ok-timeline-line:calc(100%_-_var(--ok-timeline-marker)/2)]",
    ].join(" "),
    alternate: [
      "grid-cols-[minmax(0,1fr)_var(--ok-timeline-marker)_minmax(0,1fr)]",
      "[--ok-timeline-marker-col:2] [--ok-timeline-content-col:3] [--ok-timeline-line:50%]",
      "even:text-end even:[--ok-timeline-content-col:1]",
    ].join(" "),
  },
  horizontal: {
    start: "[--ok-timeline-side:5]",
    end: "[--ok-timeline-side:1]",
    alternate: "odd:[--ok-timeline-side:5] even:[--ok-timeline-side:1]",
  },
} as const;

const ITEM_BASE = {
  vertical:
    "grid gap-x-3 pb-(--ok-timeline-gap) last:pb-0 [--ok-timeline-side:1] [--ok-timeline-marker-row:1]",
  horizontal:
    "row-span-7 grid grid-cols-1 grid-rows-subgrid pe-(--ok-timeline-gap) last:pe-0 [--ok-timeline-marker-col:1] [--ok-timeline-content-col:1] [--ok-timeline-marker-row:4]",
} as const;

// An item is one tab stop. Its rows and columns are set by the layout above, and anything inside
// it that is not a part of the timeline (a Collapsible, a row of actions) goes to the content side.
const ITEM_COMMON = [
  "group/item ok-focus-ring relative min-w-0 rounded-(--ok-radius-control) outline-none",
  "[&>:not([data-slot^='timeline-'])]:col-(--ok-timeline-content-col) [&>:not([data-slot^='timeline-'])]:mt-2",
].join(" ");

// The marker is a flat disc, told apart by its fill. With nothing inside it draws a dot; an icon replaces
// the dot. A vertical marker is centered on the first line of the title.
const MARKER = [
  "relative z-(--ok-z-raised) col-(--ok-timeline-marker-col) row-(--ok-timeline-marker-row) grid size-(--ok-timeline-marker) shrink-0 place-items-center",
  "rounded-(--ok-radius-avatar) bg-(--ok-fill-2) text-foreground",
  "[&_svg]:size-(--ok-timeline-icon) empty:after:size-[calc(var(--ok-timeline-marker)/3)] empty:after:rounded-(--ok-radius-avatar) empty:after:bg-current",
  "data-complete:bg-primary data-complete:text-primary-foreground",
  "data-current:bg-(--ok-fill-4) data-current:text-foreground",
  "data-upcoming:text-muted-foreground",
  "forced-colors:border-2 forced-colors:border-[CanvasText] forced-colors:data-complete:bg-[Highlight] forced-colors:data-current:border-[Highlight]",
].join(" ");

const MARKER_ORIENTATION = {
  vertical: "self-start mt-[calc((1lh_-_var(--ok-timeline-marker))/2)]",
  horizontal: "self-center my-3",
} as const;

// The line runs from just below its marker to just above the next one. The last event has none.
const CONNECTOR =
  "pointer-events-none bg-border data-complete:bg-primary group-last/item:hidden forced-colors:bg-[CanvasText]";

const CONNECTOR_ORIENTATION = {
  vertical: [
    "absolute -ms-px w-0.5 start-(--ok-timeline-line)",
    "top-[calc((1lh_-_var(--ok-timeline-marker))/2_+_var(--ok-timeline-marker)_+_0.25rem)]",
    "bottom-[calc(0.25rem_-_(1lh_-_var(--ok-timeline-marker))/2)]",
  ].join(" "),
  horizontal: [
    "col-(--ok-timeline-marker-col) row-(--ok-timeline-marker-row) h-0.5 self-center",
    "ms-[calc(var(--ok-timeline-marker)_+_0.25rem)] -me-[calc(var(--ok-timeline-gap)_-_0.25rem)]",
  ].join(" "),
} as const;

const TITLE =
  "col-(--ok-timeline-content-col) row-(--ok-timeline-side) min-w-0 font-medium text-foreground data-upcoming:text-muted-foreground";
const TIME =
  "ok-step-xs col-(--ok-timeline-content-col) row-[calc(var(--ok-timeline-side)+1)] min-w-0 tabular-nums text-muted-foreground";
const DESCRIPTION =
  "col-(--ok-timeline-content-col) row-[calc(var(--ok-timeline-side)+2)] mt-1 min-w-0 text-muted-foreground";

// The entrance: each event rises into place, one after the other, when the timeline scrolls into
// view. The parts below read these variants from the root.
const ROOT_VARIANTS = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.modal, ease: EASE_OUT } },
};

type TimelineProps = Omit<React.ComponentProps<typeof TimelinePrimitive>, "className"> & {
  className?: string;
  /** The size of the markers: `sm`, `default` or `lg`. */
  size?: Size;
  /**
   * Which side of the line the events sit: `start` (the marker at the start and the content after
   * it), `end` (the content before the marker) or `alternate` (the content on one side, then the
   * other). In a horizontal timeline, `end` puts the content above the line and `alternate`
   * above and below.
   */
  align?: Align;
  /**
   * Brings the events in one after another when the timeline scrolls into view. It is off under
   * reduced motion, and the events are hidden until the page has loaded.
   */
  animate?: boolean;
};

/**
 * A list of events in order, such as an activity feed, a changelog or the progress of an order,
 * with one tab stop and arrow keys between the events. Vertical or horizontal, with the events
 * after the line, before it or alternating, three marker sizes, a status for each event, and an
 * optional feed that loads more as people scroll. It is built on the Timeline of UI SDK.
 */
function Timeline({
  orientation = "vertical",
  align = "start",
  size = "default",
  animate = false,
  className,
  render,
  children,
  ref,
  ...props
}: TimelineProps) {
  const reduced = useReducedMotion() ?? false;
  // The root is a motion element only through `render`, which UI SDK gives its own ref, so the
  // entrance starts from a ref of ours: when the timeline first scrolls into view.
  const own = React.useRef<HTMLDivElement>(null);
  const [seen, setSeen] = React.useState(false);
  const motion = animate && !reduced && render === undefined;
  React.useEffect(() => {
    const node = own.current;
    if (!motion || seen || !node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setSeen(true);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [motion, seen]);
  const composed = useComposedRefs(own, ref);
  const named = "aria-label" in props || "aria-labelledby" in props;
  React.useEffect(() => {
    if (!named) warnOnce("timelineNeedsName");
  }, [named]);
  const layout = React.useMemo(() => ({ orientation, align }), [orientation, align]);
  const root = (
    <LayoutContext value={layout}>
      <AnimatedContext value={motion}>
        <TimelinePrimitive
          data-slot="timeline"
          data-align={align}
          ref={composed}
          orientation={orientation}
          className={cn(ROOT[orientation], SIZE[size], className)}
          render={
            motion ? <m.div variants={ROOT_VARIANTS} initial="hidden" animate="show" /> : render
          }
          {...props}
        >
          {children}
        </TimelinePrimitive>
      </AnimatedContext>
    </LayoutContext>
  );
  return motion ? (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">{root}</MotionConfig>
    </LazyMotion>
  ) : (
    root
  );
}

type TimelineItemProps = Omit<React.ComponentProps<typeof TimelineItemPrimitive>, "className"> & {
  className?: string;
  /**
   * What a screen reader hears after the title for an event with a `status`, such as "(in
   * progress)". It is written for you in the language of the page; pass your own text, or `false`
   * when the title already says it.
   */
  statusLabel?: string | false;
};

/** One event. It is a list item with a tab stop, named by its title and described by its time and description. */
function TimelineItem({ className, status, statusLabel, render, ...props }: TimelineItemProps) {
  const { orientation, align } = React.useContext(LayoutContext);
  const state = React.useMemo(() => ({ status, statusLabel }), [status, statusLabel]);
  const animated = React.useContext(AnimatedContext);
  return (
    <ItemContext value={state}>
      <TimelineItemPrimitive
        data-slot="timeline-item"
        status={status}
        className={cn(ITEM_COMMON, ITEM_BASE[orientation], ITEM[orientation][align], className)}
        render={animated && render === undefined ? <m.div variants={ITEM_VARIANTS} /> : render}
        {...props}
      />
    </ItemContext>
  );
}

type PartProps<T extends React.ElementType> = Omit<React.ComponentProps<T>, "className"> & {
  className?: string;
};

/**
 * The dot or icon on the line. Empty, it is a dot; put an icon inside to replace it. It shows
 * the event's status in color only, and it is hidden from a screen reader.
 */
function TimelineMarker({ className, ...props }: PartProps<typeof TimelineMarkerPrimitive>) {
  const { orientation } = React.useContext(LayoutContext);
  return (
    <TimelineMarkerPrimitive
      data-slot="timeline-marker"
      className={cn(MARKER, MARKER_ORIENTATION[orientation], className)}
      {...props}
    />
  );
}

/** The line from this event to the next. The last event has none. It is hidden from a screen reader. */
function TimelineConnector({ className, ...props }: PartProps<typeof TimelineConnectorPrimitive>) {
  const { orientation } = React.useContext(LayoutContext);
  return (
    <TimelineConnectorPrimitive
      data-slot="timeline-connector"
      className={cn(CONNECTOR, CONNECTOR_ORIENTATION[orientation], className)}
      {...props}
    />
  );
}

/**
 * The name of the event. For an event with a status, a screen reader also hears the status after
 * it, since the marker shows it in color only.
 */
function TimelineTitle({
  className,
  children,
  ...props
}: Omit<PartProps<typeof TimelineTitlePrimitive>, "children"> & { children?: React.ReactNode }) {
  const { status, statusLabel } = React.useContext(ItemContext);
  const messages = useMessages();
  const spoken =
    statusLabel === false || !status ? undefined : (statusLabel ?? messages.timelineStatus(status));
  return (
    <TimelineTitlePrimitive data-slot="timeline-title" className={cn(TITLE, className)} {...props}>
      {children}
      {spoken ? <span className="sr-only"> ({spoken})</span> : null}
    </TimelineTitlePrimitive>
  );
}

/** When it happened. Pass `dateTime` so the date can be read by machines while the text stays friendly. */
function TimelineTime({ className, ...props }: PartProps<typeof TimelineTimePrimitive>) {
  return (
    <TimelineTimePrimitive data-slot="timeline-time" className={cn(TIME, className)} {...props} />
  );
}

/** What happened, in a line or two. A screen reader hears it with the time as the event's description. */
function TimelineDescription({
  className,
  ...props
}: PartProps<typeof TimelineDescriptionPrimitive>) {
  return (
    <TimelineDescriptionPrimitive
      data-slot="timeline-description"
      className={cn(DESCRIPTION, className)}
      {...props}
    />
  );
}

export {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  createTimelineController,
};
export type { TimelineProps, TimelineItemProps, TimelineStatus };
