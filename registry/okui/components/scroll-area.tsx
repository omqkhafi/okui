// SPDX-License-Identifier: Apache-2.0
"use client";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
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
import { cn } from "@/lib/utils";

// The size is one token on the root: how thick the scrollbar is, with its padding. Class names are
// written out in full, since Tailwind finds classes by reading the source.
const SIZE = {
  sm: "[--ok-scrollbar:0.5rem]",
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

// A shadow is a gradient laid over an edge, as tall (or wide) as the content reaches past it, up to
// the fade size, so it grows in as the view leaves the edge. The color is one token on the root.
const SHADOW = "pointer-events-none absolute z-[1] [--ok-fade:0.75rem]";
const SHADOW_COLOR = "[--ok-edge:color-mix(in_oklab,var(--foreground)_16%,transparent)]";

const ROOT = "group/scroll-area relative min-h-0 min-w-0 overflow-hidden [--ok-scrollbar:0.75rem]";

// The viewport is the real scroller. It fills the root and takes the root's corners, and a keyboard
// user who lands on it gets a ring drawn inside its edge, where the root's clip cannot cut it.
const VIEWPORT = [
  "size-full rounded-[inherit]",
  "ok-focus-ring focus-visible:[outline-offset:calc(var(--ok-ring-width)*-1)]",
].join(" ");

// A scrollbar is a transparent gutter along an edge with the thumb inside it. It is there for the
// pointer: the SDK hides it from a screen reader, which scrolls the viewport itself. It fades with
// the scroll area's `type` and lets presses through while it is hidden.
const SCROLLBAR = [
  "z-10 touch-none select-none p-0.5",
  "opacity-0 transition-opacity duration-200 ease-(--ok-ease-out) motion-reduce:transition-none",
  "data-visible:opacity-100",
  "data-[orientation=vertical]:w-(--ok-scrollbar) data-[orientation=horizontal]:h-(--ok-scrollbar)",
].join(" ");

// The thumb takes its length and place from the SDK. It follows the shape of the theme, rests on
// the strong border color and darkens under the pointer and while it is dragged.
const THUMB = [
  "rounded-(--ok-radius-control) bg-[color:var(--border-strong,var(--border))]",
  "transition-colors duration-150 motion-reduce:transition-none",
  "hover:bg-muted-foreground data-dragging:bg-muted-foreground",
  "data-[orientation=vertical]:w-full data-[orientation=horizontal]:h-full",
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
      className={cn(buttonVariants({ variant: "outline", size: "icon-sm" }), TO_END, className)}
      {...props}
    >
      {children ?? <Icon icon={ArrowDown01Icon} />}
    </ScrollAreaScrollToEndPrimitive>
  );
}

type ScrollAreaProps = Omit<ScrollAreaRootProps, "children" | "onScroll"> & {
  children?: React.ReactNode;
  /**
   * The axes that scroll, and so the scrollbars drawn: `vertical` (the default), `horizontal`, or
   * `both`, which also draws the corner. A horizontal area lets its content grow as wide as it
   * needs instead of wrapping.
   */
  orientation?: Orientation;
  /** How thick the scrollbars are: `sm`, `default` or `lg`. */
  size?: Size;
  /**
   * What marks an edge the content continues past: `fade` turns the content transparent toward
   * the edge, and `shadow` lays a soft shade over it. Both grow in as the view leaves the edge and
   * are gone at the end. `none` is the default.
   */
  edges?: Edges;
  /** Draws a border and the corners of a surface around the area. */
  bordered?: boolean;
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
 * Content in a region of its own that scrolls, with scrollbars that match the theme. The browser
 * still does the scrolling, so the wheel, touch, keyboard and find in page work as usual. Pick the
 * axis with `orientation`, when the scrollbar shows with `type` (`hover`, `scroll`, `auto` or
 * `always`), mark the edges with `edges`, and drive it with a `controller`. Give it a size, such as
 * `className="h-72"`. It is built on the Scroll Area of UI SDK.
 */
function ScrollArea({
  orientation = "vertical",
  size = "default",
  edges = "none",
  bordered,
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
  const [own] = React.useState(createScrollAreaController);
  const controller: ScrollAreaController = given ?? own;
  const ref = useComposedRefs(viewportRef, viewportProps?.ref as React.Ref<HTMLDivElement>);
  const reached = React.useRef({ start: true, end: false });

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
        edges !== "none" && "[--ok-fade:2rem]",
        edges === "shadow" && SHADOW_COLOR,
        bordered && "rounded-(--ok-radius-surface) border border-border",
        className,
      )}
      {...props}
    >
      <ScrollAreaViewport
        role={named ? "region" : undefined}
        aria-label={label}
        aria-labelledby={labelledBy}
        {...viewportProps}
        ref={ref}
        onScroll={handleScroll}
        className={cn(
          OVERFLOW,
          fade,
          !horizontal && "overflow-x-hidden!",
          !vertical && "overflow-y-hidden!",
          viewportClassName,
        )}
      >
        <ScrollAreaContent className={contentClassName}>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      {edges === "shadow" ? <Shadows vertical={vertical} horizontal={horizontal} /> : null}
      {native ? null : (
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
  ScrollAreaProps,
  ScrollAreaRootProps,
  ScrollAreaScrollbarProps,
  ScrollAreaViewportProps,
};
