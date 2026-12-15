// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  createScrollAreaController,
  ScrollArea as ScrollAreaPrimitive,
  ScrollAreaContent as ScrollAreaContentPrimitive,
  ScrollAreaCorner as ScrollAreaCornerPrimitive,
  ScrollAreaScrollbar as ScrollAreaScrollbarPrimitive,
  ScrollAreaScrollToEnd as ScrollAreaScrollToEndPrimitive,
  ScrollAreaThumb as ScrollAreaThumbPrimitive,
  ScrollAreaViewport as ScrollAreaViewportPrimitive,
  type ScrollAreaController,
} from "@ui-sdk/react/scroll-area";
import * as React from "react";

import { buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { cn } from "@/lib/utils";

// The size is one token on the root: how thick the scrollbar is, with its padding. Class names are
// written out in full, since Tailwind finds classes by reading the source.
const SIZE = {
  sm: "[--ok-scrollbar:0.625rem]",
  default: "[--ok-scrollbar:0.75rem]",
  lg: "[--ok-scrollbar:1rem]",
} as const;

type Size = keyof typeof SIZE;
type Orientation = "vertical" | "horizontal" | "both";
type Edges = "none" | "fade" | "shadow";

// The edge indicators read how far the content reaches past each edge. The SDK writes those
// variables on the root and they do not inherit, so what reads them takes them with `inherit`.
const OVERFLOW = [
  "[--scroll-area-overflow-y-start:inherit]",
  "[--scroll-area-overflow-y-end:inherit]",
  "[--scroll-area-overflow-x-start:inherit]",
  "[--scroll-area-overflow-x-end:inherit]",
].join(" ");

// A fade is a mask on the viewport, so it needs no color to match the background: the content
// turns transparent at an edge it continues past, and is whole again at the end. The gradient on
// the horizontal axis runs toward the inline end, so it is turned around when the page runs the
// other way.
const FADE_Y =
  "[--ok-fade-y:linear-gradient(to_bottom,transparent,#000_min(var(--ok-fade),var(--scroll-area-overflow-y-start,0px)),#000_calc(100%_-_min(var(--ok-fade),var(--scroll-area-overflow-y-end,0px))),transparent)]";
const FADE_X =
  "[--ok-fade-x:linear-gradient(to_right,transparent,#000_min(var(--ok-fade),var(--scroll-area-overflow-x-start,0px)),#000_calc(100%_-_min(var(--ok-fade),var(--scroll-area-overflow-x-end,0px))),transparent)] rtl:[--ok-fade-x:linear-gradient(to_left,transparent,#000_min(var(--ok-fade),var(--scroll-area-overflow-x-start,0px)),#000_calc(100%_-_min(var(--ok-fade),var(--scroll-area-overflow-x-end,0px))),transparent)]";

const FADE = {
  vertical: `${FADE_Y} [mask-image:var(--ok-fade-y)]`,
  horizontal: `${FADE_X} [mask-image:var(--ok-fade-x)]`,
  both: `${FADE_Y} ${FADE_X} [mask-image:var(--ok-fade-y),var(--ok-fade-x)] [mask-composite:intersect]`,
} as const;

// No scrollbar is drawn and the browser's is put away: the wheel, touch and the keyboard scroll, and
// the fade says there is more. The SDK hides the browser's bar only when it has one of its own.
const NO_BAR = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

// The fade is a mask on the viewport, so it takes the viewport's focus ring with it at a faded edge.
// This draws the ring again over the area, where nothing masks it.
const RING = [
  "pointer-events-none absolute inset-0 z-20 rounded-[inherit]",
  "peer-focus-visible:outline-solid peer-focus-visible:outline-(length:--ok-ring-width)",
  "peer-focus-visible:outline-(--ok-ring-color) peer-focus-visible:outline-offset-[calc(var(--ok-ring-width)*-1)]",
].join(" ");

// A shadow is a gradient laid over an edge, as tall (or wide) as the content reaches past it, up to
// the fade size, so it grows in as the view leaves the edge. The color is one token on the root.
const SHADOW = "pointer-events-none absolute z-[1]";
const SHADOW_COLOR = "[--ok-edge:color-mix(in_oklab,var(--foreground)_16%,transparent)]";

const ROOT = "group/scroll-area relative min-h-0 min-w-0 overflow-hidden [--ok-scrollbar:0.75rem]";

// The viewport is the real scroller. It fills the root and takes the root's corners, and a keyboard
// user who lands on it gets a ring drawn inside its edge, where the root's clip cannot cut it.
const VIEWPORT = [
  "size-full max-h-[inherit] rounded-[inherit]",
  "ok-focus-ring focus-visible:[outline-offset:calc(var(--ok-ring-width)*-1)]",
].join(" ");

// A scrollbar is a transparent gutter along an edge with the thumb inside it. It is there for the
// pointer: the SDK hides it from a screen reader, which scrolls the viewport itself. It fades with
// the scroll area's `type` and lets presses through while it is hidden.
const SCROLLBAR = [
  "group/bar flex z-10 touch-none select-none p-0.5",
  "data-[orientation=vertical]:justify-end data-[orientation=horizontal]:items-end",
  "opacity-0 transition-opacity duration-200 ease-(--ok-ease-out) motion-reduce:transition-none",
  "data-visible:opacity-100",
  "data-[orientation=vertical]:w-(--ok-scrollbar) data-[orientation=horizontal]:h-(--ok-scrollbar)",
].join(" ");

// The thumb takes its length and place from the SDK. It follows the shape of the theme and rests on
// the strong border color. It is slim until the pointer is over its scrollbar (or it is dragged),
// then fills the gutter and darkens. A touch screen has no hover, so it stays slim there.
const THUMB = [
  "shrink-0 rounded-(--ok-radius-control) bg-[color:var(--border-strong,var(--border))]",
  "transition-[background-color,width,height] duration-150 motion-reduce:transition-none",
  "hover:bg-muted-foreground group-hover/bar:bg-muted-foreground data-dragging:bg-muted-foreground",
  "data-[orientation=vertical]:w-3/5 data-[orientation=horizontal]:h-3/5",
  "group-hover/bar:data-[orientation=vertical]:w-full group-hover/bar:data-[orientation=horizontal]:h-full",
  "data-dragging:data-[orientation=vertical]:w-full data-dragging:data-[orientation=horizontal]:h-full",
  "forced-colors:bg-[CanvasText]",
].join(" ");

const TO_END = [
  "absolute bottom-3 end-3 z-20 shadow-sm",
  "translate-y-1 opacity-0 transition-[opacity,translate] duration-200 ease-(--ok-ease-out)",
  "motion-reduce:transition-none data-visible:translate-y-0 data-visible:opacity-100",
].join(" ");

type Classless<T> = Omit<T, "className"> & { className?: string };

type ScrollAreaRootProps = Classless<React.ComponentProps<typeof ScrollAreaPrimitive>>;

/**
 * The root of a scroll area, for laying the parts out yourself. Give it a size: the viewport fills
 * it, and scrollbars sit over its edges. Most pages use `ScrollArea`, which puts the parts together.
 */
function ScrollAreaRoot({ className, ...props }: ScrollAreaRootProps) {
  return <ScrollAreaPrimitive className={cn(ROOT, className)} {...props} />;
}

type ScrollAreaViewportProps = Classless<React.ComponentProps<typeof ScrollAreaViewportPrimitive>>;

/**
 * The element that scrolls. It is a native scroller, so the wheel, touch, the keyboard and find in
 * page work as usual. One that scrolls and holds nothing focusable is a tab stop, so a keyboard
 * user can reach it; give it `role="region"` and an `aria-label` when it is worth finding.
 */
function ScrollAreaViewport({ className, ...props }: ScrollAreaViewportProps) {
  return <ScrollAreaViewportPrimitive className={cn(VIEWPORT, className)} {...props} />;
}

type ScrollAreaContentProps = Classless<React.ComponentProps<typeof ScrollAreaContentPrimitive>>;

/** Wraps what scrolls, so the SDK can measure it. */
function ScrollAreaContent({ className, ...props }: ScrollAreaContentProps) {
  return <ScrollAreaContentPrimitive className={className} {...props} />;
}

type ScrollAreaThumbProps = Classless<React.ComponentProps<typeof ScrollAreaThumbPrimitive>>;

/** The handle of a scrollbar. It sizes and moves itself along the track. */
function ScrollAreaThumb({ className, ...props }: ScrollAreaThumbProps) {
  return <ScrollAreaThumbPrimitive className={cn(THUMB, className)} {...props} />;
}

type ScrollAreaScrollbarProps = Classless<
  React.ComponentProps<typeof ScrollAreaScrollbarPrimitive>
>;

/** A scrollbar for one axis, `vertical` by default. Put `ScrollAreaThumb` inside it. */
function ScrollAreaScrollbar({ className, children, ...props }: ScrollAreaScrollbarProps) {
  return (
    <ScrollAreaScrollbarPrimitive className={cn(SCROLLBAR, className)} {...props}>
      {children ?? <ScrollAreaThumb />}
    </ScrollAreaScrollbarPrimitive>
  );
}

type ScrollAreaCornerProps = Classless<React.ComponentProps<typeof ScrollAreaCornerPrimitive>>;

/** Fills the square where the two scrollbars meet. */
function ScrollAreaCorner({ className, ...props }: ScrollAreaCornerProps) {
  return <ScrollAreaCornerPrimitive className={className} {...props} />;
}

type ScrollAreaScrollToEndProps = Classless<
  React.ComponentProps<typeof ScrollAreaScrollToEndPrimitive>
>;

/**
 * A button that scrolls back to the end, shown while the view is away from it. For a chat or a
 * log, with `stickToEnd`: it brings the view back and starts following the end again.
 */
function ScrollAreaScrollToEnd({ className, children, ...props }: ScrollAreaScrollToEndProps) {
  const messages = useMessages();
  return (
    <ScrollAreaScrollToEndPrimitive
      aria-label={messages.scrollAreaToEnd}
      className={cn(buttonVariants({ variant: "secondary", size: "icon-sm" }), TO_END, className)}
      {...props}
    >
      {children ?? <Icon icon={ChevronDownIcon} />}
    </ScrollAreaScrollToEndPrimitive>
  );
}

/** Which edges the content continues past: `true` where there is more to scroll to. */
type ScrollAreaEdges = { top: boolean; bottom: boolean; start: boolean; end: boolean };

type ScrollAreaProps = Omit<ScrollAreaRootProps, "children" | "onScroll"> & {
  children?: React.ReactNode;
  /**
   * The axes that scroll: `vertical` (the default), `horizontal`, or `both`. A horizontal area lets
   * its content grow as wide as it needs instead of wrapping.
   */
  orientation?: Orientation;
  /**
   * Draws a scrollbar for each axis that scrolls, shown as `type` says. Off by default: the area
   * scrolls with no bar, and the edges say there is more.
   */
  scrollbar?: boolean;
  /** How thick a drawn scrollbar is: `sm`, `default` or `lg`. */
  size?: Size;
  /**
   * What marks an edge the content continues past: `fade` turns the content transparent toward
   * the edge, and `shadow` lays a soft shade over it. Both grow in as the view leaves the edge and
   * are gone at the end. `fade` is the default, and `none` with `native`, whose bar a fade would
   * mask.
   */
  edges?: Edges;
  /**
   * How far a fade or a shade reaches from the edge: a number is pixels, a string is any CSS length.
   * It is 2rem for `fade` and 0.75rem for `shadow`.
   */
  edgeSize?: number | string;
  /**
   * Sets the area on a raised surface: the card's fill, its soft shadow and corners, with no border.
   */
  surface?: boolean;
  /**
   * The tallest the area grows before it scrolls: a number is pixels, a string is any CSS length.
   * Without a height, an area that grows with its content needs this (or `max-h-*`) to scroll.
   */
  maxHeight?: number | string;
  /**
   * Snaps the scroll to the children that set a `scroll-snap-align`, such as `"x mandatory"` for
   * a strip of cards. Snapping pauses while a thumb is dragged.
   */
  snap?: React.CSSProperties["scrollSnapType"];
  /**
   * Turns the vertical wheel into horizontal scrolling over a horizontal area, so a mouse wheel
   * moves a row. It lets go at either end so the page keeps scrolling. On by default.
   */
  wheelToHorizontal?: boolean;
  /**
   * Keeps the browser's own scrollbars instead of drawing them. The state, the edge indicators,
   * sticking to the end and the controller all still work.
   */
  native?: boolean;
  /** Names the viewport and makes it a landmark (`role="region"`), so it can be found and read. */
  label?: string;
  /** The id of an element that names the viewport, in place of `label`. */
  labelledBy?: string;
  /** Draws a button that scrolls back to the end while the view is away from it. */
  scrollToEndButton?: boolean;
  /** Called when the viewport scrolls, by the user or by the controller. */
  onScroll?: React.UIEventHandler<HTMLDivElement>;
  /**
   * Called when the content starts or stops continuing past an edge, and once on mount, with
   * `{ top, bottom, start, end }`. Use it for a "more below" hint. `start` and `end` follow the
   * direction of the page.
   */
  onEdgeChange?: (edges: ScrollAreaEdges) => void;
  /** Called once when the view reaches the start (the top, or the inline start). */
  onReachStart?: () => void;
  /** Called once when the view reaches the end (the bottom, or the inline end): load more here. */
  onReachEnd?: () => void;
  /** Ref of the viewport, the element that scrolls. */
  viewportRef?: React.Ref<HTMLDivElement>;
  /** Added to the viewport. Any other prop of the viewport goes in `viewportProps`. */
  viewportClassName?: string;
  /** Props of the viewport, such as `role="log"` for a chat. */
  viewportProps?: Omit<ScrollAreaViewportProps, "className" | "children">;
  /** Added to the content wrapper inside the viewport, such as padding. */
  contentClassName?: string;
};

/**
 * Content in a region of its own that scrolls, fading out at an edge it continues past. The browser
 * does the scrolling, so the wheel, touch, keyboard and find in page work as usual. Pick the axis
 * with `orientation`, ask for a themed scrollbar with `scrollbar`, change the edges with `edges`,
 * and drive it with a `controller`. Give it a size, such as
 * `className="h-72"`. It is built on the Scroll Area of UI SDK.
 */
function ScrollArea({
  orientation = "vertical",
  scrollbar = false,
  size = "default",
  edges: givenEdges,
  edgeSize,
  surface,
  maxHeight,
  snap,
  wheelToHorizontal = true,
  onEdgeChange,
  native,
  label,
  labelledBy,
  scrollToEndButton,
  controller: given,
  onScroll,
  onReachStart,
  onReachEnd,
  viewportRef,
  viewportClassName,
  viewportProps,
  contentClassName,
  className,
  children,
  ...props
}: ScrollAreaProps) {
  const edges = givenEdges ?? (native ? "none" : "fade");
  const [own] = React.useState(createScrollAreaController);
  const controller: ScrollAreaController = given ?? own;
  const viewport = React.useRef<HTMLDivElement>(null);
  const ref = useComposedRefs(
    viewport,
    viewportRef,
    viewportProps?.ref as React.Ref<HTMLDivElement>,
  );
  const reached = React.useRef({ start: true, end: false });

  // A vertical wheel moves a horizontal row, toward the inline end when it turns down. It lets go
  // at either end, so the page scrolls on, and leaves a trackpad's sideways swipe alone.
  const wheel = orientation === "horizontal" && wheelToHorizontal;
  React.useEffect(() => {
    const element = viewport.current;
    if (!element || !wheel) return;
    const onWheel = (event: WheelEvent) => {
      if (event.defaultPrevented || event.ctrlKey) return;
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1;
      const delta = event.deltaY * unit;
      const position = Math.abs(element.scrollLeft);
      const room = element.scrollWidth - element.clientWidth;
      if ((delta > 0 && position >= room - 1) || (delta < 0 && position <= 0)) return;
      event.preventDefault();
      const sign = getComputedStyle(element).direction === "rtl" ? -1 : 1;
      element.scrollBy({ left: delta * sign });
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [wheel]);

  const listener = React.useRef(onEdgeChange);
  React.useEffect(() => {
    listener.current = onEdgeChange;
  });
  const watching = Boolean(onEdgeChange);
  React.useEffect(() => {
    const element = viewport.current;
    if (!element || !watching) return;
    let last = "";
    const measure = () => {
      const position = Math.abs(element.scrollLeft);
      const edgesNow: ScrollAreaEdges = {
        top: element.scrollTop > 1,
        bottom: element.scrollTop + element.clientHeight < element.scrollHeight - 1,
        start: position > 1,
        end: position + element.clientWidth < element.scrollWidth - 1,
      };
      const key = `${+edgesNow.top}${+edgesNow.bottom}${+edgesNow.start}${+edgesNow.end}`;
      if (key === last) return;
      last = key;
      listener.current?.(edgesNow);
    };
    measure();
    element.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => {
      element.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [watching]);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    viewportProps?.onScroll?.(event);
    onScroll?.(event);
    const start = controller.isAtStart();
    const end = controller.isAtEnd();
    if (start && !reached.current.start) onReachStart?.();
    if (end && !reached.current.end) onReachEnd?.();
    reached.current = { start, end };
  };

  const vertical = orientation !== "horizontal";
  const horizontal = orientation !== "vertical";
  const named = label || labelledBy;
  const fade = edges === "fade" ? FADE[orientation] : undefined;

  return (
    <ScrollAreaRoot
      controller={controller}
      className={cn(
        SIZE[size],
        edges === "fade" && "[--ok-fade:2rem]",
        edges === "shadow" && "[--ok-fade:0.75rem]",
        edges === "shadow" && SHADOW_COLOR,
        surface &&
          "rounded-(--ok-radius-surface) bg-card text-card-foreground shadow-md forced-colors:border",
        className,
      )}
      {...props}
      style={{
        ...(maxHeight === undefined ? null : { maxHeight }),
        ...(edgeSize === undefined
          ? null
          : { "--ok-fade": typeof edgeSize === "number" ? `${edgeSize}px` : edgeSize }),
        ...(props.style as React.CSSProperties | undefined),
      }}
    >
      <ScrollAreaViewport
        role={named ? "region" : undefined}
        aria-label={label}
        aria-labelledby={labelledBy}
        {...viewportProps}
        style={{
          ...(snap ? { scrollSnapType: snap } : null),
          ...(viewportProps?.style as React.CSSProperties | undefined),
        }}
        ref={ref}
        onScroll={handleScroll}
        className={cn(
          "peer",
          OVERFLOW,
          fade,
          !scrollbar && !native && NO_BAR,
          native && "ok-scrollbar",
          !horizontal && "overflow-x-hidden!",
          !vertical && "overflow-y-hidden!",
          viewportClassName,
        )}
      >
        <ScrollAreaContent className={contentClassName}>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      {edges === "fade" ? <div aria-hidden data-slot="scroll-area-ring" className={RING} /> : null}
      {edges === "shadow" ? <Shadows vertical={vertical} horizontal={horizontal} /> : null}
      {native || !scrollbar ? null : (
        <>
          {vertical ? <ScrollAreaScrollbar orientation="vertical" /> : null}
          {horizontal ? <ScrollAreaScrollbar orientation="horizontal" /> : null}
          {vertical && horizontal ? <ScrollAreaCorner /> : null}
        </>
      )}
      {scrollToEndButton ? <ScrollAreaScrollToEnd /> : null}
    </ScrollAreaRoot>
  );
}

// The four shades, one per edge, each as thick as the content reaches past its edge.
const SHADES = {
  top: "inset-x-0 top-0 h-[min(var(--ok-fade),var(--scroll-area-overflow-y-start,0px))] bg-linear-to-b from-(--ok-edge) to-transparent [--scroll-area-overflow-y-start:inherit]",
  bottom:
    "inset-x-0 bottom-0 h-[min(var(--ok-fade),var(--scroll-area-overflow-y-end,0px))] bg-linear-to-t from-(--ok-edge) to-transparent [--scroll-area-overflow-y-end:inherit]",
  start:
    "inset-y-0 start-0 w-[min(var(--ok-fade),var(--scroll-area-overflow-x-start,0px))] bg-linear-to-r rtl:bg-linear-to-l from-(--ok-edge) to-transparent [--scroll-area-overflow-x-start:inherit]",
  end: "inset-y-0 end-0 w-[min(var(--ok-fade),var(--scroll-area-overflow-x-end,0px))] bg-linear-to-l rtl:bg-linear-to-r from-(--ok-edge) to-transparent [--scroll-area-overflow-x-end:inherit]",
} as const;

function Shadows({ vertical, horizontal }: { vertical: boolean; horizontal: boolean }) {
  return (
    <>
      {vertical ? (
        <>
          <div aria-hidden data-slot="scroll-area-edge" className={cn(SHADOW, SHADES.top)} />
          <div aria-hidden data-slot="scroll-area-edge" className={cn(SHADOW, SHADES.bottom)} />
        </>
      ) : null}
      {horizontal ? (
        <>
          <div aria-hidden data-slot="scroll-area-edge" className={cn(SHADOW, SHADES.start)} />
          <div aria-hidden data-slot="scroll-area-edge" className={cn(SHADOW, SHADES.end)} />
        </>
      ) : null}
    </>
  );
}

export {
  createScrollAreaController,
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaScrollToEnd,
  ScrollAreaThumb,
  ScrollAreaViewport,
};
export type {
  ScrollAreaController,
  ScrollAreaEdges,
  ScrollAreaProps,
  ScrollAreaRootProps,
  ScrollAreaScrollbarProps,
  ScrollAreaViewportProps,
};
