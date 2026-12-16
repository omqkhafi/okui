// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui tooltip component.
//
// MIT License
//
// Copyright (c) 2023 shadcn
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
"use client";

import {
  Tooltip as TooltipPrimitive,
  TooltipArrow as TooltipArrowPrimitive,
  TooltipContent as TooltipContentPrimitive,
  TooltipShortcut as TooltipShortcutPrimitive,
  TooltipTrigger as TooltipTriggerPrimitive,
} from "@ui-sdk/react/tooltip";
import * as React from "react";

import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// Class names are written out in full: Tailwind finds classes by reading the source.
//
// A tooltip is the overlay level of the layer rules: the float surface (`--ok-surface-float`) under
// exactly `shadow-lg`, with the hairline of an overlay (`--ok-edge-overlay`, clear in light, a faint
// line of the text color in dark) and the edge `ok-edge-contrast` gives back under more contrast and
// in forced colors. It sits on the popup layer, above a dialog.
// Its padding is two inset tokens: `--ok-space-inset-sm` at the sides and `--ok-space-inset-xs`
// above and below, around text at the `xs` step.
const BODY = [
  "ok-popup ok-text ok-edge-contrast z-(--ok-z-popup) m-0 w-fit max-w-xs overflow-visible",
  "rounded-(--ok-radius-surface) border border-(--ok-edge-overlay) bg-(--ok-surface-float) text-xs text-balance text-popover-foreground shadow-lg",
  "px-(--ok-space-inset-sm) py-(--ok-space-inset-xs)",
].join(" ");

// The arrow is a square turned 45 degrees with the body's surface and edge on the two sides that
// show, so only its tip does. UI SDK puts --arrow-offset on the content: how far along the edge the
// trigger's center is. The arrow's own direction is pinned to ltr, so its logical offsets are the edge
// offsets whatever the page direction is. The measured offset is the middle of the arrow, so the
// square starts half its size before it, and the body's 1px edge is taken off the start as well.
const ARROW = [
  "pointer-events-none absolute size-2 rotate-45 rounded-[1px] border-(--ok-edge-overlay) bg-(--ok-surface-float) contrast-more:border-(--border-strong) [--arrow-from:calc(var(--arrow-offset)-0.25rem-1px)] [direction:ltr]",
  "data-[side=top]:-bottom-1.25 data-[side=top]:start-(--arrow-from) data-[side=top]:border-e data-[side=top]:border-b",
  "data-[side=bottom]:-top-1.25 data-[side=bottom]:start-(--arrow-from) data-[side=bottom]:border-s data-[side=bottom]:border-t",
  "data-[side=left]:-end-1.25 data-[side=left]:top-(--arrow-from) data-[side=left]:border-e data-[side=left]:border-t",
  "data-[side=right]:-start-1.25 data-[side=right]:top-(--arrow-from) data-[side=right]:border-s data-[side=right]:border-b",
].join(" ");

// D51: the pointer rests 200 ms before a tooltip opens (UI SDK's own default is 600), keyboard focus
// opens it at once, and it closes as soon as the pointer and focus have left.
type Delays = { delay: number; closeDelay: number };

const DelayContext = React.createContext<Delays>({ delay: 200, closeDelay: 0 });

type TooltipProviderProps = Partial<Delays> & { children?: React.ReactNode };

/**
 * Sets the delay of every Tooltip below it. A prop on one Tooltip wins, a nested provider wins over
 * the one above it for what it sets, and a Tooltip without any provider uses 200 ms and 0. It
 * exists so code written for the Radix or Base UI shadcn, which wraps the app in one, still runs.
 */
function TooltipProvider({ delay, closeDelay, children }: TooltipProviderProps) {
  const parent = React.useContext(DelayContext);
  const value = React.useMemo(
    () => ({ delay: delay ?? parent.delay, closeDelay: closeDelay ?? parent.closeDelay }),
    [delay, closeDelay, parent.delay, parent.closeDelay],
  );
  return <DelayContext.Provider value={value}>{children}</DelayContext.Provider>;
}

type TooltipProps = React.ComponentProps<typeof TooltipPrimitive>;

/**
 * Names or describes its trigger, on hover and on keyboard focus. Keep the content to a few words
 * of plain text, and never put the only copy of something important in it: a touch screen has no
 * hover. `toggleable` lets a tap open it, for an info button whose only job is the tip.
 */
function Tooltip({ delay, closeDelay, ...props }: TooltipProps) {
  const defaults = React.useContext(DelayContext);
  return (
    <TooltipPrimitive
      {...props}
      delay={delay ?? defaults.delay}
      closeDelay={closeDelay ?? defaults.closeDelay}
    />
  );
}

function TooltipTrigger(props: React.ComponentProps<typeof TooltipTriggerPrimitive>) {
  return <TooltipTriggerPrimitive {...props} />;
}

// What a person can focus or press. A tooltip cannot be focused, so none of it can be reached.
const INTERACTIVE =
  "a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]:not([contenteditable='false']), [role='button'], [role='link'], [role='menuitem']";

// A ref callback, so it runs when the content mounts. The content is in the page from the start,
// hidden, and its children are committed before its ref attaches: a link or a button inside it is
// found at the first render, not only once it opens.
function warnWhenInteractive(node: HTMLElement | null) {
  if (node && process.env.NODE_ENV !== "production" && node.querySelector(INTERACTIVE)) {
    warnOnce("tooltipPlainText");
  }
}

type TooltipContentProps = Omit<
  React.ComponentProps<typeof TooltipContentPrimitive>,
  "className" | "children"
> & {
  className?: string;
  children?: React.ReactNode;
  /** A small pointer toward the trigger, on the side the tooltip landed on. Off by default. */
  arrow?: boolean;
};

/**
 * The tooltip itself: the float surface of the overlay level, plain text only. `side` is `top` by default and takes
 * `inline-start` and `inline-end`, which follow the page direction; `align` `start` and `end` do
 * too. It flips to the other side when there is no room.
 */
function TooltipContent({
  className,
  children,
  arrow = false,
  side = "top",
  // The arrow's tip reaches about 6px past the edge, so it needs a wider gap than the bare box.
  sideOffset = arrow ? 8 : 4,
  collisionPadding = 8,
  ref,
  ...props
}: TooltipContentProps) {
  const composed = useComposedRefs<HTMLDivElement>(warnWhenInteractive, ref);

  return (
    <TooltipContentPrimitive
      {...props}
      ref={composed}
      side={side}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      className={cn(BODY, className)}
    >
      {children}
      {arrow ? <TooltipArrow /> : null}
    </TooltipContentPrimitive>
  );
}

function TooltipArrow({ className, ...props }: React.ComponentProps<typeof TooltipArrowPrimitive>) {
  return <TooltipArrowPrimitive {...props} className={cn(ARROW, className)} />;
}

/**
 * The keys of the tooltip's `shortcut`, such as `⌘S` or `Ctrl+S`, after the text. Keys read left to
 * right and use Western digits in every language, so it keeps its own direction. It is hidden from
 * assistive technology: the trigger carries `aria-keyshortcuts` instead.
 */
function TooltipShortcut({
  className,
  ...props
}: React.ComponentProps<typeof TooltipShortcutPrimitive>) {
  return (
    <TooltipShortcutPrimitive
      dir="ltr"
      {...props}
      className={cn(
        "ms-2 inline-block whitespace-nowrap text-muted-foreground tabular-nums [unicode-bidi:isolate]",
        className,
      )}
    />
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipShortcut, TooltipTrigger };
export type { TooltipContentProps, TooltipProps, TooltipProviderProps };
