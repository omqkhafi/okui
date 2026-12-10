// SPDX-License-Identifier: Apache-2.0
"use client";

import { DragDropVerticalIcon } from "@hugeicons/core-free-icons";
import {
  createResizableController,
  Resizable as ResizablePrimitive,
  ResizableHandle as ResizableHandlePrimitive,
  ResizablePanel as ResizablePanelPrimitive,
  resizableStorageKey,
} from "@ui-sdk/react/resizable";
import type {
  ResizableController,
  ResizableLayoutChangeDetails,
  ResizableLayoutChangeReason,
  ResizableLayoutCommitDetails,
  ResizableSize,
  ResizableStorage,
} from "@ui-sdk/react/resizable";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { cn } from "@/lib/utils";

// The group is a flex row (or a column, when it is vertical) that takes the size of what holds it,
// so give that a width and a height. A group inside a panel is the usual way to nest one.
const ROOT = "group/resizable flex size-full min-h-0 min-w-0 text-sm";

type ResizableProps = Omit<React.ComponentProps<typeof ResizablePrimitive>, "className"> & {
  className?: string;
};

/**
 * A row (or a column) of panels with a handle between each two, which people drag, or focus and
 * move with the arrow keys, to share the room differently. Sizes are percentages of the group, or a
 * length in `px` or `rem`. `orientation="vertical"` stacks the panels. A group inside a panel
 * makes a layout that splits both ways. Everything follows the page direction: in an RTL page
 * the first panel is on the far side, and dragging, the arrow keys and the sizes follow it. It is
 * built on the Resizable of UI SDK.
 */
function Resizable({ className, ...props }: ResizableProps) {
  return <ResizablePrimitive data-slot="resizable" className={cn(ROOT, className)} {...props} />;
}

// A panel keeps its content inside it and scrolls it. Collapsed to a size above 0 it only clips,
// so a rail of icons has no scrollbar of its own.
const PANEL = "min-h-0 min-w-0 overflow-auto data-collapsed:overflow-hidden";

type ResizablePanelProps = Omit<
  React.ComponentProps<typeof ResizablePanelPrimitive>,
  "className"
> & {
  className?: string;
};

/**
 * One panel. `defaultSize`, `minSize` and `maxSize` are a percentage or a length (`30`, `"30%"`,
 * `"240px"`, `"15rem"`); the panels without a `defaultSize` share what is left. `collapsible` lets it
 * fold down to `collapsedSize` (0 by default) when it is dragged past its minimum, or with Enter or
 * a double click on its handle. Give it an `id` for the controller and for a saved layout.
 */
function ResizablePanel({ className, ...props }: ResizablePanelProps) {
  return (
    <ResizablePanelPrimitive
      data-slot="resizable-panel"
      className={cn(PANEL, className)}
      {...props}
    />
  );
}

// The handle is a line of one pixel, with the press area the UI SDK gives it around it (10 pixels,
// and 24 for touch). On hover, while dragging and on keyboard focus a bar of three pixels shows
// over the line, drawn from a pseudo-element so the panels never move: the line stays where it is
// and the bar is as far past each side of it. Hover uses the strong border, a drag and focus the
// primary color and the focus ring.
const HANDLE = [
  "group/handle relative z-10 flex shrink-0 items-center justify-center bg-border outline-none forced-colors:bg-[CanvasText]",
  "[--ok-edge:var(--border-strong,var(--border))]",
  "after:pointer-events-none after:absolute after:rounded-full after:bg-transparent after:transition-colors after:duration-(--ok-dur-hover) after:ease-(--ok-ease-out) motion-reduce:after:transition-none",
  "data-[orientation=horizontal]:w-px data-[orientation=horizontal]:cursor-col-resize data-[orientation=horizontal]:after:inset-y-0 data-[orientation=horizontal]:after:-inset-x-px",
  "data-[orientation=vertical]:h-px data-[orientation=vertical]:cursor-row-resize data-[orientation=vertical]:after:inset-x-0 data-[orientation=vertical]:after:-inset-y-px",
  "not-data-disabled:data-hovering:after:bg-(--ok-edge)",
  "not-data-disabled:data-dragging:after:bg-primary",
  "focus-visible:after:bg-(--ok-ring-color) focus-visible:data-dragging:after:bg-primary",
  "forced-colors:not-data-disabled:data-hovering:after:bg-[Highlight] forced-colors:focus-visible:after:bg-[Highlight]",
  "data-disabled:cursor-default",
].join(" ");

// The grip: a small raised tab on the line with three rows of dots (two columns of three for a
// handle that runs up and down, and the same turned a quarter for one across).
const GRIP = [
  "pointer-events-none z-10 flex shrink-0 items-center justify-center rounded-(--ok-radius-control-xs) border border-(--ok-edge) bg-background text-muted-foreground shadow-xs",
  "transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
  "group-data-[orientation=horizontal]/handle:h-6 group-data-[orientation=horizontal]/handle:w-4",
  "group-data-[orientation=vertical]/handle:h-4 group-data-[orientation=vertical]/handle:w-6 group-data-[orientation=vertical]/handle:[&>svg]:rotate-90",
  "group-not-data-disabled/handle:group-data-hovering/handle:text-foreground group-not-data-disabled/handle:group-data-dragging/handle:text-foreground",
  "group-focus-visible/handle:[outline:var(--ok-ring-width)_solid_var(--ok-ring-color)] group-focus-visible/handle:[outline-offset:var(--ok-ring-offset)]",
  "group-data-disabled/handle:opacity-50",
].join(" ");

type ResizableHandleProps = Omit<
  React.ComponentProps<typeof ResizableHandlePrimitive>,
  "className"
> & {
  className?: string;
  /** Shows a grip on the line, so it is plain that it can be dragged. The line alone is the default. */
  withHandle?: boolean;
};

/**
 * The divider between two panels, and the one thing to grab. It is a focusable separator: the
 * arrow keys along the group move it (Shift for a larger step, Home and End as far as it goes) and
 * Enter folds a collapsible panel beside it. Name each one with `aria-label`, such as "Resize
 * files"; without one it is named from the page's language. `disabled` fixes it in place. What you
 * put inside replaces the grip.
 */
function ResizableHandle({
  className,
  withHandle = false,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: ResizableHandleProps) {
  const messages = useMessages();
  const named = ariaLabel ?? (ariaLabelledby === undefined ? messages.resizableHandle : undefined);
  return (
    <ResizableHandlePrimitive
      data-slot="resizable-handle"
      aria-label={named}
      aria-labelledby={ariaLabelledby}
      className={cn(HANDLE, className)}
      {...props}
    >
      {children ??
        (withHandle ? (
          <span aria-hidden="true" data-slot="resizable-grip" className={GRIP}>
            <Icon icon={DragDropVerticalIcon} size={14} />
          </span>
        ) : null)}
    </ResizableHandlePrimitive>
  );
}

export {
  createResizableController,
  Resizable,
  ResizableHandle,
  ResizablePanel,
  resizableStorageKey,
};
export type {
  ResizableController,
  ResizableHandleProps,
  ResizableLayoutChangeDetails,
  ResizableLayoutChangeReason,
  ResizableLayoutCommitDetails,
  ResizablePanelProps,
  ResizableProps,
  ResizableSize,
  ResizableStorage,
};
