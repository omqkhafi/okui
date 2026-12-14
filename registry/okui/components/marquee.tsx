// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { PauseIcon } from "@/lib/okui/icons/pause";
import { PlayIcon } from "@/lib/okui/icons/play";
import { cn } from "@/lib/utils";

type MarqueeOrientation = "horizontal" | "vertical";
type MarqueeFade = "sm" | "default" | "lg";
type MarqueeReducedLayout = "scroll" | "wrap";

// ---------------------------------------------------------------------------------------------
// Numbers

/** Pixels per second, when neither `speed` nor `duration` is given. */
const DEFAULT_SPEED = 50;
/** More copies than this never help: the content would be a few pixels wide. */
const MAX_COPIES = 48;
// A reversed or flung animation plays backward, and an animation that runs backward past the start of
// its timeline ends. Keeping the clock a thousand cycles in makes the start unreachable.
const CLOCK_BIAS = 1000;
// How fast the speed follows a change: the gap to the target shrinks by this time constant, so a stop
// or a start settles in about three times it. It is the `modal` tier of the motion scale (300ms).
const EASE_TAU_MS = 100;
// A release at speed carries on, and the same easing brings it back to the pace of the row.
const FLING_TAU_MS = 420;
// A pointer that has not moved this far is a press, not a drag.
const DRAG_THRESHOLD = 4;
// The fastest a fling may make the row, as a multiple of its own pace.
const MAX_RATE = 16;

/**
 * How long one pass of the row takes, in milliseconds: `duration` (seconds for one copy of the
 * content to pass) when it is given, else the width of the copy over `speed` (pixels per second).
 * Zero means there is nothing to move.
 */
function marqueeDuration({
  distance,
  speed = DEFAULT_SPEED,
  duration,
}: {
  distance: number;
  speed?: number;
  duration?: number;
}): number {
  if (duration !== undefined && duration > 0) return duration * 1000;
  if (!(speed > 0) || !(distance > 0)) return 0;
  return (distance / speed) * 1000;
}

/**
 * How many copies of the content the row holds: enough that the visible length is always covered while
 * one copy leaves, so there is never a gap, and never fewer than two. `repeat` raises the floor.
 */
function marqueeCopies({
  view,
  group,
  repeat,
}: {
  view: number;
  group: number;
  repeat?: number;
}): number {
  const needed = group > 0 && view > 0 ? Math.ceil(view / group) + 1 : 2;
  const floor = repeat !== undefined && repeat >= 2 ? Math.floor(repeat) : 2;
  return Math.min(MAX_COPIES, Math.max(floor, needed));
}

const wrap = (value: number) => value - Math.floor(value);

/**
 * The position of the row as a fraction of one copy, counted toward the start of the line. A row that
 * moves toward the end plays its animation backward, so the two are mirrors of each other.
 */
function phaseToProgress(phase: number, reverse: boolean): number {
  return reverse ? wrap(1 - wrap(phase)) : wrap(phase);
}

// ---------------------------------------------------------------------------------------------
// The people who asked for less motion

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// The row is laid out for reduced motion by CSS alone (a media query), so the markup the server
// sends is already correct. This only decides whether to start an animation.
function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

// ---------------------------------------------------------------------------------------------
// The rows of a group

type GroupValue = {
  orientation: MarqueeOrientation;
  alternate: boolean;
  held: boolean;
  speed?: number;
  duration?: number;
  fade?: boolean | MarqueeFade;
  draggable?: boolean;
  pauseOnHover?: boolean;
  reducedLayout?: MarqueeReducedLayout;
};

const GroupContext = React.createContext<GroupValue | null>(null);
const RowContext = React.createContext(0);

// ---------------------------------------------------------------------------------------------
// The row

type EngineHolds = {
  hover: boolean;
  focus: boolean;
  press: boolean;
  drag: boolean;
  offscreen: boolean;
  hidden: boolean;
};

type Engine = {
  anim: Animation | null;
  raf: number;
  last: number;
  /** How fast the row runs now, as a multiple of its own pace. It eases toward `target`. */
  rate: number;
  target: 0 | 1;
  tau: number;
  /** Where the row is, in copies toward the start. It survives a change of size or speed. */
  phase: number;
  duration: number;
  distance: number;
  sign: 1 | -1;
  reverse: boolean;
  external: boolean;
  holds: EngineHolds;
};

function createEngine(): Engine {
  return {
    anim: null,
    raf: 0,
    last: 0,
    rate: 1,
    target: 1,
    tau: EASE_TAU_MS,
    phase: 0,
    duration: 0,
    distance: 0,
    sign: 1,
    reverse: false,
    external: false,
    holds: {
      hover: false,
      focus: false,
      press: false,
      drag: false,
      offscreen: false,
      hidden: false,
    },
  };
}

type MarqueeProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The items of one pass. They are repeated to fill the line, so give them no `id`. */
  children?: React.ReactNode;
  /** `horizontal` (the default) runs along the line of text; `vertical` runs down. A vertical row needs a height. */
  orientation?: MarqueeOrientation;
  /** Runs the other way. By default a row moves toward the start of the line, so it turns around in an Arabic page by itself. */
  reverse?: boolean;
  /** Pixels per second, whatever the width of the content. Default 50. */
  speed?: number;
  /** Seconds for one copy of the content to pass, in place of `speed`. A wider content then moves faster. */
  duration?: number;
  /** The space between items and between copies: a CSS length, or a number of pixels. Default `1rem`. */
  gap?: string | number;
  /** Fewest copies of the content in the row. Auto by default: as many as fill the line, plus one that leaves. */
  repeat?: number;
  /** The edges melt into the page: `true` is `default` (3rem), or `sm` (1.5rem), `lg` (5rem). Default on. */
  fade?: boolean | MarqueeFade;
  /** Slows to a stop while a mouse is over the row. Default on. */
  pauseOnHover?: boolean;
  /** Stops while focus is inside the row, and brings the focused item into view. Default on. */
  pauseOnFocus?: boolean;
  /** Stops while a finger or a button is held down on it. Default on. */
  pauseOnPress?: boolean;
  /** Lets the row be dragged with a mouse, a pen or a finger, and carries on at the speed of the release. */
  draggable?: boolean;
  /** Shows a button that pauses and resumes the row. A row that moves for more than five seconds should have one. */
  controls?: boolean;
  /** Controls whether the row is paused by the person. */
  paused?: boolean;
  /** Whether an uncontrolled row starts paused. */
  defaultPaused?: boolean;
  /** Called with the new state when the control is pressed. */
  onPausedChange?: (paused: boolean) => void;
  /** What a person who asks for reduced motion gets: a row to scroll, or the items wrapped into a grid. Default `scroll`. */
  reducedLayout?: MarqueeReducedLayout;
  /** The name of the region. A built-in text in the page's language by default. */
  label?: string;
  /** The names of the pause and resume button. Built-in texts by default. */
  pauseLabel?: string;
  playLabel?: string;
};

const FADE_SIZE = {
  sm: "data-[fade=sm]:[--ok-marquee-fade:1.5rem]",
  default: "data-[fade=default]:[--ok-marquee-fade:3rem]",
  lg: "data-[fade=lg]:[--ok-marquee-fade:5rem]",
} as const;

function fadeName(fade: boolean | MarqueeFade): MarqueeFade | undefined {
  if (fade === false) return undefined;
  return fade === true ? "default" : fade;
}

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/**
 * Items that move along a line without end, such as logos, quotes or cards. One pass of the content is
 * copied until the line is full, and the row slides by exactly one copy and starts again, so the loop
 * has no seam. The movement is a Web Animation on `transform`, which the browser runs off the main
 * thread, so React renders once and not on every frame.
 *
 * It slows to a stop and speeds up again in a few hundred milliseconds, never abruptly. It stops under
 * the mouse, with focus inside, while pressed, out of view and in a hidden tab, and a person can pause
 * it for good with `controls`. For a person who asks for reduced motion it does not move at all: it is a
 * row to scroll, or a grid.
 */
function Marquee({
  className,
  children,
  orientation: orientationProp,
  reverse: reverseProp,
  speed: speedProp,
  duration: durationProp,
  gap: gapProp,
  repeat,
  fade: fadeProp,
  pauseOnHover: pauseOnHoverProp,
  pauseOnFocus = true,
  pauseOnPress = true,
  draggable: draggableProp,
  controls = false,
  paused: pausedProp,
  defaultPaused = false,
  onPausedChange,
  reducedLayout: reducedLayoutProp,
  label,
  pauseLabel,
  playLabel,
  ref,
  ...props
}: MarqueeProps) {
  const messages = useMessages();
  const group = React.useContext(GroupContext);
  const index = React.useContext(RowContext);
  const orientation = orientationProp ?? group?.orientation ?? "horizontal";
  const vertical = orientation === "vertical";
  const reverse = reverseProp ?? Boolean(group?.alternate && index % 2 === 1);
  const speed = speedProp ?? group?.speed;
  const duration = durationProp ?? group?.duration;
  const gap = gapProp ?? "1rem";
  const fade = fadeName(fadeProp ?? group?.fade ?? true);
  const pauseOnHover = pauseOnHoverProp ?? group?.pauseOnHover ?? true;
  const draggable = draggableProp ?? group?.draggable ?? false;
  const reducedLayout = reducedLayoutProp ?? group?.reducedLayout ?? "scroll";
  const groupHeld = group?.held ?? false;
  const reduced = usePrefersReducedMotion();

  const controlled = pausedProp !== undefined;
  const [innerPaused, setInnerPaused] = React.useState(defaultPaused);
  const userPaused = controlled ? pausedProp : innerPaused;
  const togglePaused = () => {
    const next = !userPaused;
    if (!controlled) setInnerPaused(next);
    onPausedChange?.(next);
  };

  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const firstRef = React.useRef<HTMLDivElement | null>(null);
  const [metrics, setMetrics] = React.useState({ group: 0, view: 0, sign: 1 as 1 | -1 });
  const copies = marqueeCopies({ view: metrics.view, group: metrics.group, repeat });

  // The running state lives in one object that is never replaced, so no frame renders React.
  const engineRef = React.useRef<Engine>(createEngine());

  // Moves the row toward where it should run: a full pace, or a stop. It never jumps, except when
  // nobody can see it, or a hand is holding it.
  const settle = React.useCallback((immediate = false) => {
    const e = engineRef.current;
    const h = e.holds;
    const stopped =
      e.external || h.hover || h.focus || h.press || h.drag || h.offscreen || h.hidden;
    e.target = stopped ? 0 : 1;
    viewportRef.current?.toggleAttribute("data-held", stopped);
    const anim = e.anim;
    if (!anim) return;
    if (immediate || h.offscreen || h.hidden || h.drag) {
      if (e.raf) cancelAnimationFrame(e.raf);
      e.raf = 0;
      e.rate = e.target;
      anim.playbackRate = e.target;
      return;
    }
    if (e.raf || e.rate === e.target) return;
    const tick = (now: number) => {
      e.raf = 0;
      const current = e.anim;
      if (!current) return;
      const dt = Math.min(64, now - e.last);
      e.last = now;
      e.rate = e.target + (e.rate - e.target) * Math.exp(-dt / e.tau);
      if (Math.abs(e.rate - e.target) < 0.004) {
        e.rate = e.target;
        e.tau = EASE_TAU_MS;
      }
      current.playbackRate = e.rate;
      if (e.rate !== e.target) e.raf = requestAnimationFrame(tick);
    };
    e.last = performance.now();
    e.raf = requestAnimationFrame(tick);
  }, []);

  // What the row is made of changes: measure one copy and the line it runs in.
  useIsomorphicLayoutEffect(() => {
    const viewport = viewportRef.current;
    const first = firstRef.current;
    if (!viewport || !first) return;
    const read = () => {
      const box = first.getBoundingClientRect();
      const frame = viewport.getBoundingClientRect();
      const next = {
        group: vertical ? box.height : box.width,
        view: vertical ? frame.height : frame.width,
        sign: (!vertical && getComputedStyle(viewport).direction === "rtl" ? -1 : 1) as 1 | -1,
      };
      setMetrics((prev) =>
        Math.abs(prev.group - next.group) < 0.01 &&
        Math.abs(prev.view - next.view) < 0.01 &&
        prev.sign === next.sign
          ? prev
          : next,
      );
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(viewport);
    observer.observe(first);
    return () => observer.disconnect();
  }, [vertical, children, gap]);

  // The movement itself: one animation of `transform` by exactly one copy, looped.
  useIsomorphicLayoutEffect(() => {
    const engine = engineRef.current;
    const track = trackRef.current;
    const length = metrics.group;
    const total = marqueeDuration({ distance: length, speed, duration });
    if (reduced || !track || !(length > 0) || !(total > 0) || typeof track.animate !== "function") {
      return;
    }
    // The row slides toward the start of the line, so the distance is signed by the direction of the
    // page, and the copy the keyframes end on looks exactly like the one they start on.
    const travel = vertical ? length : length * metrics.sign;
    const anim = track.animate(
      [
        { transform: "translate3d(0, 0, 0)" },
        {
          transform: vertical
            ? `translate3d(0, ${-travel}px, 0)`
            : `translate3d(${-travel}px, 0, 0)`,
        },
      ],
      {
        duration: total,
        iterations: Number.POSITIVE_INFINITY,
        easing: "linear",
        direction: reverse ? "reverse" : "normal",
      },
    );
    anim.currentTime = (CLOCK_BIAS + phaseToProgress(engine.phase, reverse)) * total;
    engine.anim = anim;
    engine.duration = total;
    engine.distance = length;
    engine.sign = vertical ? 1 : metrics.sign;
    engine.reverse = reverse;
    engine.rate = engine.target;
    settle(true);
    return () => {
      const progress = (Number(anim.currentTime) / total) % 1;
      engine.phase = phaseToProgress(progress < 0 ? progress + 1 : progress, reverse);
      if (engine.raf) cancelAnimationFrame(engine.raf);
      engine.raf = 0;
      engine.anim = null;
      anim.cancel();
    };
  }, [metrics.group, metrics.sign, speed, duration, vertical, reverse, reduced, settle]);

  // The person's own pause, and the pause of the group the row belongs to.
  useIsomorphicLayoutEffect(() => {
    const engine = engineRef.current;
    engine.external = userPaused || groupHeld;
    settle();
  }, [userPaused, groupHeld, settle]);

  // Out of view and in a hidden tab, nothing moves.
  React.useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const holds = engineRef.current.holds;
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver((entries) => {
            const last = entries[entries.length - 1];
            if (!last) return;
            holds.offscreen = !last.isIntersecting;
            settle();
          });
    observer?.observe(viewport);
    const onVisibility = () => {
      holds.hidden = document.visibilityState === "hidden";
      settle();
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [settle]);

  // The pointer, the keyboard and the hand.
  React.useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const engine = engineRef.current;
    const h = engine.holds;
    const undo: Array<() => void> = [];
    const on = <T extends EventTarget>(
      target: T,
      type: string,
      handler: (event: never) => void,
      options?: boolean,
    ) => {
      target.addEventListener(type, handler as EventListener, options);
      undo.push(() => target.removeEventListener(type, handler as EventListener, options));
    };

    const read = () => {
      const progress = (Number(engine.anim?.currentTime ?? 0) / (engine.duration || 1)) % 1;
      return phaseToProgress(progress < 0 ? progress + 1 : progress, engine.reverse);
    };
    // `by` is how far the content moves on the screen, in pixels, positive toward the larger
    // coordinate. The row's own position runs toward the start of the line.
    const shift = (by: number) => {
      const anim = engine.anim;
      if (!anim || !engine.distance) return;
      const phase = read() - (by * engine.sign) / engine.distance;
      anim.currentTime = (CLOCK_BIAS + phaseToProgress(phase, engine.reverse)) * engine.duration;
    };

    if (pauseOnHover) {
      on(viewport, "pointerenter", (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        h.hover = true;
        settle();
      });
      on(viewport, "pointerleave", () => {
        h.hover = false;
        settle();
      });
    }

    if (pauseOnFocus) {
      on(viewport, "focusin", (event: FocusEvent) => {
        h.focus = true;
        settle(true);
        // Bring the focused item into view, by moving the row and not the page.
        const target = event.target;
        if (!(target instanceof Element)) return;
        const frame = viewport.getBoundingClientRect();
        const item = target.getBoundingClientRect();
        const from = vertical ? frame.y : frame.x;
        const size = vertical ? frame.height : frame.width;
        const at = vertical ? item.y : item.x;
        const extent = vertical ? item.height : item.width;
        if (at < from) shift(from - at);
        else if (at + extent > from + size) shift(from + size - (at + extent));
      });
      on(viewport, "focusout", (event: FocusEvent) => {
        if (event.relatedTarget instanceof Node && viewport.contains(event.relatedTarget)) return;
        h.focus = false;
        settle();
      });
    }

    let suppress = false;
    type Drag = {
      id: number;
      start: number;
      pos: number;
      moved: boolean;
      samples: Array<{ t: number; pos: number }>;
    };
    let drag: Drag | null = null;

    const finish = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const done = drag;
      drag = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      h.press = false;
      if (done.moved) {
        suppress = true;
        setTimeout(() => {
          suppress = false;
        }, 0);
        h.drag = false;
        viewport.removeAttribute("data-dragging");
        // The speed of the release, over the last moments of the drag, becomes the speed of the row.
        const last = done.samples[done.samples.length - 1];
        const first = done.samples[0];
        let velocity = 0;
        if (last && first && last.t > first.t && event.timeStamp - last.t < 80) {
          velocity = ((last.pos - first.pos) / (last.t - first.t)) * 1000;
        }
        const pace =
          ((engine.reverse ? 1 : -1) * engine.sign * engine.distance) / (engine.duration / 1000);
        const rate = pace ? Math.max(-MAX_RATE, Math.min(MAX_RATE, velocity / pace)) : 0;
        engine.rate = Math.abs(velocity) < 30 ? 0 : rate;
        engine.tau = FLING_TAU_MS;
        if (engine.anim) engine.anim.playbackRate = engine.rate;
      }
      settle();
    };
    const move = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const pos = vertical ? event.clientY : event.clientX;
      if (!drag.moved) {
        if (Math.abs(pos - drag.start) < DRAG_THRESHOLD) return;
        drag.moved = true;
        h.drag = true;
        viewport.setAttribute("data-dragging", "");
        settle(true);
        drag.pos = pos;
      }
      const by = pos - drag.pos;
      drag.pos = pos;
      if (by) shift(by);
      drag.samples.push({ t: event.timeStamp, pos });
      while (drag.samples.length > 2 && event.timeStamp - drag.samples[0]!.t > 100) {
        drag.samples.shift();
      }
    };

    on(viewport, "pointerdown", (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      suppress = false;
      if (pauseOnPress) {
        h.press = true;
        settle();
      }
      if (draggable && engine.anim) {
        const pos = vertical ? event.clientY : event.clientX;
        drag = {
          id: event.pointerId,
          start: pos,
          pos,
          moved: false,
          samples: [{ t: event.timeStamp, pos }],
        };
        engine.tau = EASE_TAU_MS;
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", finish);
        window.addEventListener("pointercancel", finish);
      } else if (pauseOnPress) {
        const release = () => {
          h.press = false;
          settle();
          window.removeEventListener("pointerup", release);
          window.removeEventListener("pointercancel", release);
        };
        window.addEventListener("pointerup", release);
        window.addEventListener("pointercancel", release);
      }
    });
    // A drag that ends over a link must not follow it.
    on(
      viewport,
      "click",
      (event: Event) => {
        if (!suppress) return;
        event.preventDefault();
        event.stopPropagation();
      },
      true,
    );
    on(viewport, "dragstart", (event: Event) => {
      if (draggable) event.preventDefault();
    });

    return () => {
      undo.forEach((fn) => fn());
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      h.hover = false;
      h.focus = false;
      h.press = false;
      h.drag = false;
      viewport.removeAttribute("data-dragging");
    };
  }, [pauseOnHover, pauseOnFocus, pauseOnPress, draggable, vertical, reduced, settle]);

  const gapValue = typeof gap === "number" ? `${gap}px` : gap;
  const scrollable = reduced && reducedLayout === "scroll";

  return (
    <div
      ref={ref}
      role="region"
      aria-label={label ?? messages.marqueeRegion}
      data-slot="marquee"
      data-orientation={orientation}
      data-reduced={reducedLayout}
      data-paused={userPaused ? "" : undefined}
      className={cn(
        "group/marquee flex w-full max-w-full min-w-0 flex-col gap-2",
        vertical && "h-80",
        "motion-reduce:data-[reduced=wrap]:h-auto",
        className,
      )}
      {...props}
    >
      <div
        ref={viewportRef}
        data-slot="marquee-viewport"
        data-orientation={orientation}
        data-fade={fade}
        data-draggable={draggable ? "" : undefined}
        tabIndex={scrollable ? 0 : undefined}
        style={{ "--ok-marquee-gap": gapValue } as React.CSSProperties}
        className={cn(
          "relative min-h-0 min-w-0 flex-1 overflow-clip ok-focus-ring",
          // Its width never depends on the content, so a row inside a flex or grid parent cannot widen it.
          "data-[orientation=horizontal]:contain-inline-size",
          "[--ok-marquee-edge:min(var(--ok-marquee-fade),40%)]",
          FADE_SIZE.sm,
          FADE_SIZE.default,
          FADE_SIZE.lg,
          "data-[fade]:[mask-image:linear-gradient(90deg,transparent,currentcolor_var(--ok-marquee-edge),currentcolor_calc(100%_-_var(--ok-marquee-edge)),transparent)]",
          "data-[fade]:data-[orientation=vertical]:[mask-image:linear-gradient(180deg,transparent,currentcolor_var(--ok-marquee-edge),currentcolor_calc(100%_-_var(--ok-marquee-edge)),transparent)]",
          "data-draggable:cursor-grab data-draggable:select-none data-dragging:cursor-grabbing",
          "data-draggable:data-[orientation=horizontal]:touch-pan-y data-draggable:data-[orientation=vertical]:touch-pan-x",
          "motion-reduce:overflow-auto motion-reduce:[mask-image:none] motion-reduce:cursor-auto",
          "motion-reduce:group-data-[reduced=wrap]/marquee:overflow-visible",
        )}
      >
        <div
          ref={trackRef}
          data-slot="marquee-track"
          className={cn(
            "flex w-max",
            "data-[orientation=vertical]:h-max data-[orientation=vertical]:w-full data-[orientation=vertical]:flex-col",
            "motion-reduce:group-data-[reduced=wrap]/marquee:w-full",
          )}
          data-orientation={orientation}
        >
          {Array.from({ length: copies }, (_, copy) => (
            <div
              key={copy}
              ref={copy === 0 ? firstRef : undefined}
              data-slot="marquee-content"
              data-orientation={orientation}
              // The copies after the first exist only to keep the line full. They are hidden from
              // assistive technology and out of the tab order, so every item is read once.
              aria-hidden={copy === 0 ? undefined : true}
              inert={copy === 0 ? undefined : true}
              className={cn(
                "flex shrink-0 items-center gap-(--ok-marquee-gap) pe-(--ok-marquee-gap)",
                "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:pe-0 data-[orientation=vertical]:pb-(--ok-marquee-gap)",
                copy > 0 && "motion-reduce:hidden",
                "motion-reduce:group-data-[reduced=wrap]/marquee:w-full motion-reduce:group-data-[reduced=wrap]/marquee:flex-row motion-reduce:group-data-[reduced=wrap]/marquee:flex-wrap motion-reduce:group-data-[reduced=wrap]/marquee:p-0",
              )}
            >
              {children}
            </div>
          ))}
        </div>
      </div>
      {controls ? (
        <div data-slot="marquee-controls" className="flex justify-end motion-reduce:hidden">
          <Button
            variant="secondary"
            size="icon-sm"
            aria-label={
              userPaused
                ? (playLabel ?? messages.marqueePlay)
                : (pauseLabel ?? messages.marqueePause)
            }
            onClick={togglePaused}
          >
            <Icon icon={userPaused ? PlayIcon : PauseIcon} />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Several rows

type MarqueeGroupProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** One `Marquee` for each row. */
  children?: React.ReactNode;
  /** `horizontal` rows stack down the page; `vertical` ones stand side by side. Each row takes it. */
  orientation?: MarqueeOrientation;
  /** Every other row runs the other way. On by default; a row's own `reverse` wins. */
  alternate?: boolean;
  /** The space between rows. A CSS length, or a number of pixels. Default `1rem`. */
  gap?: string | number;
  /** The default `speed` of the rows. Give a row its own for a different pace. */
  speed?: number;
  /** The default `duration` of the rows, in seconds. */
  duration?: number;
  /** The default `fade` of the rows. */
  fade?: boolean | MarqueeFade;
  /** The default `draggable` of the rows. */
  draggable?: boolean;
  /** The default `reducedLayout` of the rows. */
  reducedLayout?: MarqueeReducedLayout;
  /** Slows all the rows when the mouse is over any of them, so the page reads as one block. Default on. */
  pauseOnHover?: boolean;
};

/**
 * Rows that belong together: they stack, run in turn the other way, share their defaults and stop
 * together under the mouse.
 */
function MarqueeGroup({
  className,
  children,
  orientation = "horizontal",
  alternate = true,
  gap = "1rem",
  speed,
  duration,
  fade,
  draggable,
  reducedLayout,
  pauseOnHover = true,
  ...props
}: MarqueeGroupProps) {
  const [hovered, setHovered] = React.useState(false);
  const value = React.useMemo<GroupValue>(
    () => ({
      orientation,
      alternate,
      held: pauseOnHover && hovered,
      speed,
      duration,
      fade,
      draggable,
      pauseOnHover,
      reducedLayout,
    }),
    [
      orientation,
      alternate,
      pauseOnHover,
      hovered,
      speed,
      duration,
      fade,
      draggable,
      reducedLayout,
    ],
  );
  const rows = React.Children.toArray(children);
  return (
    <GroupContext.Provider value={value}>
      <div
        data-slot="marquee-rows"
        data-orientation={orientation}
        style={{ gap: typeof gap === "number" ? `${gap}px` : gap }}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        className={cn(
          "flex w-full max-w-full min-w-0 flex-col data-[orientation=vertical]:flex-row data-[orientation=vertical]:*:flex-1",
          className,
        )}
        {...props}
      >
        {rows.map((row, position) => (
          <RowContext.Provider
            key={React.isValidElement(row) ? (row.key ?? position) : position}
            value={position}
          >
            {row}
          </RowContext.Provider>
        ))}
      </div>
    </GroupContext.Provider>
  );
}

export { Marquee, MarqueeGroup, marqueeCopies, marqueeDuration, phaseToProgress };
export type {
  MarqueeFade,
  MarqueeGroupProps,
  MarqueeOrientation,
  MarqueeProps,
  MarqueeReducedLayout,
};
