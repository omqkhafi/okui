// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui skeleton component.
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
import * as React from "react";

import { controlSize, type ControlSize } from "@/lib/okui/control";
import { cn } from "@/lib/utils";

// A placeholder is the size of what will replace it, from the same tokens:
//   - a control (`shape="control"`, `size`) is as high as `--ok-control-<size>`;
//   - an avatar or a circle (`size`) is a square of `--ok-avatar-<size>`;
//   - a paragraph (SkeletonText) is as high as the lines of text of its step of the type scale.
// Its fill is `--ok-skeleton`, which foundation.css sets to a fill step (`--ok-fill-3`), so it reads
// the same on the page, a card and a popup. The tokens it sets are `--ok-skeleton-*`
// (`-shimmer-speed`, `-pulse-speed`, `-stagger`, `-delay`, `-index`), listed in the API table.

type SkeletonAnimation = "shimmer" | "pulse" | "none";
type SkeletonShape = "control" | "avatar" | "circle";
/** The sizes of an avatar: 24, 32, 40 or 56 px. */
type SkeletonSize = "sm" | "md" | "lg" | "xl";
/** The rungs of the control ladder, for a skeleton that stands for a control. */
type SkeletonControlSize = ControlSize;

/** The radius of a field or a button, of an Avatar (it follows the shape presets), or a circle. */
const SHAPE: Record<SkeletonShape, string> = {
  control: "rounded-(--ok-radius-control)",
  avatar: "rounded-(--ok-radius-avatar)",
  circle: "rounded-(--ok-radius-full)",
};

/** A square with the side of an Avatar: 24, 32, 40 or 56 px, from the tokens. */
const SQUARE: Record<SkeletonSize, string> = {
  sm: "size-(--ok-avatar-sm) shrink-0",
  md: "size-(--ok-avatar-md) shrink-0",
  lg: "size-(--ok-avatar-lg) shrink-0",
  xl: "size-(--ok-avatar-xl) shrink-0",
};

type SkeletonBase = Omit<React.ComponentProps<"div">, "children"> & {
  /**
   * How the placeholder moves. `shimmer` is a soft highlight along the reading direction, `pulse`
   * is the opacity breathing, `none` never moves. Under reduced motion `shimmer` is the pulse.
   */
  animation?: SkeletonAnimation;
  /** Seconds per cycle, for a shimmer and for a pulse. Default 1.6 and 2; see the tokens. */
  speed?: number;
};

type SkeletonProps = SkeletonBase &
  (
    | {
        /** The radius of a field or a button, the default. A radius in `className` replaces it. */
        shape?: "control";
        /**
         * A rung of the control ladder: the height is `--ok-control-<size>`, as high as a Button
         * or a field of that size. The width comes from `className`. Without it the height does too.
         */
        size?: SkeletonControlSize;
      }
    | {
        /** `avatar` follows the shape presets the way an Avatar does, `circle` is always round. */
        shape: "avatar" | "circle";
        /** A square of 24, 32, 40 or 56 px, the Avatar sizes. Without it the size comes from `className`. */
        size?: SkeletonSize;
      }
  );

/**
 * A placeholder for content that is on its way: a block the size and shape of what will replace
 * it. A control takes its height from `size` (the control ladder), an avatar its side (the Avatar
 * sizes), and a block of any other kind its size from `className`. The default radius is a
 * control's, so it stands in for a field or a button, and the shape presets apply. It is hidden
 * from assistive technology: the region that loads says so once (`aria-busy`, a SkeletonRegion, or
 * one Loader or status element).
 */
function Skeleton({
  className,
  style,
  animation = "shimmer",
  shape = "control",
  size,
  speed,
  ...props
}: SkeletonProps) {
  const custom =
    speed !== undefined && speed > 0
      ? ({
          "--ok-skeleton-shimmer-speed": `${speed}s`,
          "--ok-skeleton-pulse-speed": `${speed}s`,
          ...style,
        } as React.CSSProperties)
      : style;
  const sized =
    size === undefined
      ? null
      : shape === "control"
        ? controlSize(size as SkeletonControlSize).height
        : SQUARE[size as SkeletonSize];

  return (
    <div
      {...props}
      aria-hidden="true"
      data-slot="skeleton"
      data-animation={animation}
      className={cn("ok-skeleton", SHAPE[shape], sized, className)}
      style={custom}
    />
  );
}

/** The step of the type scale a paragraph stands for: its line height is the pitch of the lines. */
type SkeletonTextSize = "sm" | "default" | "lg";

// A line of placeholder is as high as a line of text of its step (`h-lh` of the step's own line
// height, which `ok-text` makes the Arabic one under `:lang(ar)`), so a paragraph of N lines is as
// high as N lines of text. The bar in it is the font size of the step, in the middle of the line.
const LINE: Record<SkeletonTextSize, { step: string; bar: string }> = {
  sm: { step: "ok-step-xs", bar: "h-(--ok-text-xs)" },
  default: { step: "ok-step-sm", bar: "h-(--ok-text-sm)" },
  lg: { step: "ok-step-base", bar: "h-(--ok-text-base)" },
};

const MAX_LINES = 10;

type SkeletonTextProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** How many lines, from 1 to 10. Default 3. */
  lines?: number;
  /**
   * The step of the type scale the lines stand for: `sm` is `xs` text (16 px lines), `default` is
   * `sm` text (20 px) and `lg` is `base` text (24 px). Default is `default`.
   */
  size?: SkeletonTextSize;
  /** The width of the last line of several, a CSS length. Default `60%`. One line is full width. */
  lastLineWidth?: string;
  /** Milliseconds each line starts after the one above it. Default 120; 0 moves them together. */
  stagger?: number;
  animation?: SkeletonAnimation;
  speed?: number;
};

/**
 * A paragraph of placeholder lines: full width, the last one shorter, each line starting a beat
 * after the one above it so the motion travels down as a wave. It is as high as a paragraph of the
 * same number of lines of text of its step. The lines are Skeletons, so the whole block is hidden
 * from assistive technology.
 */
function SkeletonText({
  className,
  style,
  lines = 3,
  size = "default",
  lastLineWidth = "60%",
  stagger = 120,
  animation,
  speed,
  ...props
}: SkeletonTextProps) {
  const count = Number.isFinite(lines) ? Math.min(Math.max(Math.trunc(lines), 1), MAX_LINES) : 3;
  const { step, bar } = LINE[size];
  const custom = {
    "--ok-skeleton-stagger": `${Math.max(stagger, 0)}ms`,
    ...style,
  } as React.CSSProperties;

  return (
    <div
      {...props}
      aria-hidden="true"
      data-slot="skeleton-text"
      className={cn("ok-text flex w-full flex-col", step, className)}
      style={custom}
    >
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex h-lh items-center">
          <Skeleton
            animation={animation}
            speed={speed}
            className={cn(bar, "w-full")}
            style={
              {
                "--ok-skeleton-index": index,
                ...(count > 1 && index === count - 1 ? { inlineSize: lastLineWidth } : null),
              } as React.CSSProperties
            }
          />
        </div>
      ))}
    </div>
  );
}

export { Skeleton, SkeletonText };
export type {
  SkeletonAnimation,
  SkeletonControlSize,
  SkeletonProps,
  SkeletonShape,
  SkeletonSize,
  SkeletonTextProps,
  SkeletonTextSize,
};
