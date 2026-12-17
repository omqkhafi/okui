// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

type FloatPosition =
  | "top-start"
  | "top-center"
  | "top-end"
  | "center-start"
  | "center"
  | "center-end"
  | "bottom-start"
  | "bottom-center"
  | "bottom-end";
type FloatAnchor = "viewport" | "container";
/** How it shows and hides: scale and fade, fade only, or at once. */
type FloatMotion = "scale" | "fade" | "none";
/** Where it stacks against the rest of the page. */
type FloatLayer = "base" | "raised" | "overlay";
/** Where a stack grows from its first child: `start` and `end` are the edges of the line. */
type FloatDirection = "up" | "down" | "start" | "end";
type FloatOffset = number | string | { x?: number | string; y?: number | string };

// Component tokens (rule 13), written once here. `--ok-float-offset` is the distance from the edge and
// `--ok-float-x` and `--ok-float-y` are the two axes of it, each the offset until `offset` says
// otherwise (`floatVars`). Written in full so that Tailwind finds each class.
const TOKENS =
  "[--ok-float-offset:var(--ok-space-inset-md)] [--ok-float-x:var(--ok-float-offset)] [--ok-float-y:var(--ok-float-offset)]";

// Logical offsets only: `start` and `end` follow the page direction. A center is the middle of the
// line or of the height, and the box moves back by half its own size; across the line that takes
// the opposite sign when the page is RTL. The `translate` property is separate from the
// `transform` that press feedback uses, so a button inside a float is not disturbed.
const SAFE_BOTTOM = "bottom-[max(var(--ok-float-y),env(safe-area-inset-bottom))]";
const PLAIN_BOTTOM = "bottom-(--ok-float-y)";
const VERTICAL = {
  top: "top-(--ok-float-y)",
  center: "top-1/2 -translate-y-1/2",
} as const;
const HORIZONTAL = {
  start: "start-(--ok-float-x)",
  center: "start-1/2 -translate-x-1/2 rtl:translate-x-1/2",
  end: "end-(--ok-float-x)",
} as const;
const LAYER: Record<FloatLayer, string> = {
  base: "z-(--ok-z-sticky)",
  raised: "z-(--ok-z-float)",
  overlay: "z-(--ok-z-popup)",
};
const DIRECTION: Record<FloatDirection, string> = {
  up: "flex-col-reverse",
  down: "flex-col",
  start: "flex-row-reverse",
  end: "flex-row",
};
// Showing and hiding. `visibility` flips at the end of the fade, so a hidden float is also out of
// the tab order and of the accessibility tree. Reduced motion shows and hides at once.
const MOTION: Record<FloatMotion, string> = {
  scale:
    "transition-[opacity,scale,visibility] duration-(--ok-dur-base) motion-reduce:duration-0 data-[hidden=true]:invisible data-[hidden=true]:scale-90 data-[hidden=true]:opacity-0",
  fade: "transition-[opacity,visibility] duration-(--ok-dur-base) motion-reduce:duration-0 data-[hidden=true]:invisible data-[hidden=true]:opacity-0",
  none: "data-[hidden=true]:invisible",
};

function vertical(position: FloatPosition) {
  return position === "center" ? "center" : (position.split("-")[0] as "top" | "center" | "bottom");
}
function horizontal(position: FloatPosition) {
  return position === "center" ? "center" : (position.split("-")[1] as "start" | "center" | "end");
}

/** The classes that place a box. Exported so another component can place itself without a wrapper. */
function floatClasses({
  position = "bottom-end",
  anchor = "viewport",
  motion = "scale",
  layer = "raised",
  safeArea = true,
}: Pick<FloatProps, "position" | "anchor" | "motion" | "layer" | "safeArea">) {
  const row = vertical(position);
  return cn(
    anchor === "viewport" ? "fixed" : "absolute",
    LAYER[layer],
    TOKENS,
    row === "bottom" ? (safeArea ? SAFE_BOTTOM : PLAIN_BOTTOM) : VERTICAL[row],
    HORIZONTAL[horizontal(position)],
    MOTION[motion],
  );
}

/** The custom properties that carry an offset. */
function floatVars(offset: FloatOffset | undefined): React.CSSProperties | undefined {
  if (offset === undefined) return undefined;
  const length = (value: number | string) => (typeof value === "number" ? `${value}px` : value);
  if (typeof offset === "object") {
    return {
      ...(offset.x !== undefined && { "--ok-float-x": length(offset.x) }),
      ...(offset.y !== undefined && { "--ok-float-y": length(offset.y) }),
    } as React.CSSProperties;
  }
  return { "--ok-float-offset": length(offset) } as React.CSSProperties;
}

// A stack grows away from the nearest edge: up from the bottom, down from the top, and along the
// line from a side. From the middle it grows down.
function defaultDirection(position: FloatPosition): FloatDirection {
  const row = vertical(position);
  if (row === "bottom") return "up";
  if (row === "top") return "down";
  const column = horizontal(position);
  return column === "start" ? "end" : column === "end" ? "start" : "down";
}

function stackAlign(position: FloatPosition, direction: FloatDirection) {
  if (direction === "start" || direction === "end") return "items-center";
  const column = horizontal(position);
  return column === "end" ? "items-end" : column === "start" ? "items-start" : "items-center";
}

// Anything inside a float is laid out by it, so a component that places itself, such as a float
// button, takes no position of its own there.
const FloatPlacedContext = React.createContext(false);
/** Whether a float already places what is inside it. */
const useFloatPlaced = () => React.useContext(FloatPlacedContext);

type FloatStack = { direction: FloatDirection; className: string };
const FloatStackContext = React.createContext<FloatStack | null>(null);
/** The direction and the classes of the group around, for parts that stack like it. */
const useFloatStack = () => React.useContext(FloatStackContext);

type FloatProps = React.ComponentProps<"div"> & {
  /** Where it sits: a row (top, center, bottom) and a column (start, center, end). `start` and `end` follow the page direction. */
  position?: FloatPosition;
  /** `viewport` stays on screen while the page scrolls; `container` sits in the nearest positioned parent. */
  anchor?: FloatAnchor;
  /** Distance from the edge: pixels, a CSS length, or `{ x, y }` for each axis. Default `1rem`. */
  offset?: FloatOffset;
  /** `false` hides it, with the motion, and takes it out of the tab order. */
  visible?: boolean;
  /** How it shows and hides. */
  motion?: FloatMotion;
  /** Where it stacks. `base` is under `raised`, which is under `overlay`. */
  layer?: FloatLayer;
  /** Keep bottom positions clear of the safe area of a phone. */
  safeArea?: boolean;
  /** Called when Escape is pressed inside it, for a float the person can dismiss. */
  onDismiss?: () => void;
};

/**
 * Keeps anything in one place on the screen, or in a container: a button, a notice, a toolbar, a
 * status chip. It is a plain `div` that is positioned; what it holds is yours. Give it a `role` or
 * an `aria-label` when its content needs one, for example `role="status"`.
 */
function Float({
  position = "bottom-end",
  anchor = "viewport",
  offset,
  visible = true,
  motion = "scale",
  layer = "raised",
  safeArea = true,
  onDismiss,
  onKeyDown,
  className,
  style,
  ...props
}: FloatProps) {
  return (
    <FloatPlacedContext.Provider value>
      <div
        data-slot="float"
        data-hidden={visible ? undefined : "true"}
        style={{ ...floatVars(offset), ...style }}
        className={cn(floatClasses({ position, anchor, motion, layer, safeArea }), className)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (onDismiss && !event.defaultPrevented && event.key === "Escape") onDismiss();
        }}
        {...props}
      />
    </FloatPlacedContext.Provider>
  );
}

type FloatGroupProps = FloatProps & {
  /** Where the stack grows from its first child. By default away from the nearest edge. */
  direction?: FloatDirection;
};

/** Several floating things in one place, stacked, with the first at the corner. */
function FloatGroup({ position = "bottom-end", direction, className, ...props }: FloatGroupProps) {
  const named = Boolean(props["aria-label"] || props["aria-labelledby"]);
  React.useEffect(() => {
    if (!named) warnOnce("floatGroupNeedsLabel");
  }, [named]);
  const way = direction ?? defaultDirection(position);
  const stack = React.useMemo(
    () => ({
      direction: way,
      className: cn("flex gap-2", DIRECTION[way], stackAlign(position, way)),
    }),
    [way, position],
  );
  return (
    <FloatStackContext.Provider value={stack}>
      <Float
        role="group"
        data-slot="float-group"
        position={position}
        className={cn(stack.className, className)}
        {...props}
      />
    </FloatStackContext.Provider>
  );
}

export { Float, FloatGroup, floatClasses, floatVars, useFloatPlaced, useFloatStack };
export type {
  FloatAnchor,
  FloatDirection,
  FloatGroupProps,
  FloatLayer,
  FloatMotion,
  FloatOffset,
  FloatPosition,
  FloatProps,
};
