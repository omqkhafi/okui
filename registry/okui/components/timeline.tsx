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

// The size is two tokens on the root: the box of the marker, and the icon inside it. Class names
// are written out in full, since Tailwind finds classes by reading the source.
const SIZE = {
  sm: "[--ok-tl-marker:1rem] [--ok-tl-icon:0.625rem]",
  default: "[--ok-tl-marker:1.5rem] [--ok-tl-icon:0.875rem]",
  lg: "[--ok-tl-marker:2rem] [--ok-tl-icon:1.125rem]",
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
  vertical: "group/timeline flex min-w-0 flex-col text-sm [--ok-tl-gap:1.5rem]",
  horizontal: [
    "group/timeline -m-1 grid min-w-0 grid-flow-col auto-cols-[minmax(10rem,1fr)] p-1 text-sm",
    "grid-rows-[auto_auto_auto_auto_auto_auto_auto] overflow-x-auto [--ok-tl-gap:1.5rem]",
  ].join(" "),
} as const;

// Where the marker and the content sit, by where the line runs. In alternate, the content takes
// the end side of the line on the first event and the start side on the next, and so on.
const ITEM = {
  vertical: {
    start: [
      "grid-cols-[var(--ok-tl-marker)_minmax(0,1fr)]",
      "[--ok-tl-marker-col:1] [--ok-tl-content-col:2] [--ok-tl-line:calc(var(--ok-tl-marker)/2)]",
    ].join(" "),
    end: [
      "grid-cols-[minmax(0,1fr)_var(--ok-tl-marker)] text-end",
      "[--ok-tl-marker-col:2] [--ok-tl-content-col:1]",
      "[--ok-tl-line:calc(100%_-_var(--ok-tl-marker)/2)]",
    ].join(" "),
    alternate: [
      "grid-cols-[minmax(0,1fr)_var(--ok-tl-marker)_minmax(0,1fr)]",
      "[--ok-tl-marker-col:2] [--ok-tl-content-col:3] [--ok-tl-line:50%]",
      "even:text-end even:[--ok-tl-content-col:1]",
    ].join(" "),
  },
  horizontal: {
    start: "[--ok-tl-side:5]",
    end: "[--ok-tl-side:1]",
    alternate: "odd:[--ok-tl-side:5] even:[--ok-tl-side:1]",
  },
} as const;

const ITEM_BASE = {
  vertical: "grid gap-x-3 pb-(--ok-tl-gap) last:pb-0 [--ok-tl-side:1] [--ok-tl-marker-row:1]",
  horizontal:
    "row-span-7 grid grid-cols-[minmax(0,1fr)] grid-rows-subgrid pe-(--ok-tl-gap) last:pe-0 [--ok-tl-marker-col:1] [--ok-tl-content-col:1] [--ok-tl-marker-row:4]",
} as const;

// An item is one tab stop. Its rows and columns are set by the layout above, and anything inside
// it that is not a part of the timeline (a Collapsible, a row of actions) goes to the content side.
const ITEM_COMMON = [
  "group/item ok-text ok-focus-ring relative min-w-0 rounded-(--ok-radius-control) text-sm leading-6 outline-none",
  "[&>:not([data-slot^='timeline-'])]:col-(--ok-tl-content-col) [&>:not([data-slot^='timeline-'])]:mt-2",
].join(" ");

// The marker is a ring of a status color. With nothing inside it draws a dot; an icon replaces
// the dot. A vertical marker is centered on the first line of the title.
const MARKER = [
  "relative z-1 col-(--ok-tl-marker-col) row-(--ok-tl-marker-row) grid size-(--ok-tl-marker) shrink-0 place-items-center",
  "rounded-(--ok-radius-avatar) border-2 border-border-strong bg-background text-foreground",
  "[&_svg]:size-(--ok-tl-icon) empty:after:size-[calc(var(--ok-tl-marker)/3)] empty:after:rounded-(--ok-radius-avatar) empty:after:bg-current",
  "data-complete:border-primary data-complete:bg-primary data-complete:text-primary-foreground",
  "data-current:border-primary data-current:text-primary data-current:ring-4 data-current:ring-primary/20",
  "data-upcoming:border-border data-upcoming:text-muted-foreground",
  "forced-colors:border-[CanvasText] forced-colors:data-complete:bg-[Highlight] forced-colors:data-current:border-[Highlight]",
].join(" ");

const MARKER_ORIENTATION = {
  vertical: "self-start mt-[calc((1lh_-_var(--ok-tl-marker))/2)]",
  horizontal: "self-center my-3",
} as const;

// The line runs from just below its marker to just above the next one. The last event has none.
const CONNECTOR =
  "pointer-events-none bg-border data-complete:bg-primary group-last/item:hidden forced-colors:bg-[CanvasText]";

const CONNECTOR_ORIENTATION = {
  vertical: [
    "absolute -ms-px w-0.5 start-(--ok-tl-line)",
    "top-[calc((1lh_-_var(--ok-tl-marker))/2_+_var(--ok-tl-marker)_+_0.25rem)]",
    "bottom-[calc(0.25rem_-_(1lh_-_var(--ok-tl-marker))/2)]",
  ].join(" "),
  horizontal: [
    "col-(--ok-tl-marker-col) row-(--ok-tl-marker-row) h-0.5 self-center",
    "ms-[calc(var(--ok-tl-marker)_+_0.25rem)] -me-[calc(var(--ok-tl-gap)_-_0.25rem)]",
  ].join(" "),
} as const;

const TITLE =
  "col-(--ok-tl-content-col) row-(--ok-tl-side) min-w-0 font-medium text-foreground data-upcoming:text-muted-foreground";
const TIME =
  "col-(--ok-tl-content-col) row-[calc(var(--ok-tl-side)+1)] min-w-0 text-xs leading-5 tabular-nums text-muted-foreground";
const DESCRIPTION =
  "col-(--ok-tl-content-col) row-[calc(var(--ok-tl-side)+2)] mt-1 min-w-0 text-muted-foreground";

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
