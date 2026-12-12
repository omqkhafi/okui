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

import { cn } from "@/lib/utils";

type SkeletonAnimation = "shimmer" | "pulse" | "none";
type SkeletonShape = "control" | "avatar" | "circle";
type SkeletonSize = "sm" | "md" | "lg" | "xl";

/** The radius of a field or a button, of an Avatar (it follows the shape presets), or a circle. */
const SHAPE: Record<SkeletonShape, string> = {
  control: "rounded-(--ok-radius-control)",
  avatar: "rounded-(--ok-radius-avatar)",
  circle: "rounded-(--ok-radius-full)",
};

/** A square with the side of an Avatar: 24, 32, 40 or 56 px, from the tokens. */
const SIZE: Record<SkeletonSize, string> = {
  sm: "size-(--ok-avatar-sm) shrink-0",
  md: "size-(--ok-avatar-md) shrink-0",
  lg: "size-(--ok-avatar-lg) shrink-0",
  xl: "size-(--ok-avatar-xl) shrink-0",
};

type SkeletonProps = Omit<React.ComponentProps<"div">, "children"> & {
  /**
   * How the placeholder moves. `shimmer` is a soft highlight along the reading direction, `pulse`
   * is the opacity breathing, `none` never moves. Under reduced motion `shimmer` is the pulse.
   */
  animation?: SkeletonAnimation;
  /**
   * The radius. `control` (default) is a field's or a button's, `avatar` follows the shape
   * presets the way an Avatar does, `circle` is always round. A radius in `className` replaces it.
   */
  shape?: SkeletonShape;
  /** A square of 24, 32, 40 or 56 px, the Avatar sizes. Without it the size comes from `className`. */
  size?: SkeletonSize;
  /** Seconds per cycle, for a shimmer and for a pulse. Default 1.6 and 2; see the tokens. */
  speed?: number;
};

/**
 * A placeholder for content that is on its way: a block the size and shape of what will replace
 * it. Size and shape come from `className`, or from `shape` and `size` for an avatar; the default
 * radius is a control's, so it stands in for a field or a button, and the shape presets apply. It
 * is hidden from assistive technology: the region that loads says so once (`aria-busy`, a
 * SkeletonRegion, or one Loader or status element).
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

  return (
    <div
      {...props}
      aria-hidden="true"
      data-slot="skeleton"
      data-animation={animation}
      className={cn("ok-skeleton", SHAPE[shape], size ? SIZE[size] : null, className)}
      style={custom}
    />
  );
}

type SkeletonTextSize = "sm" | "default" | "lg";

/** The height of a line, and the gap between lines: 12, 16 or 20 px, and 6, 8 or 10. */
const LINE: Record<SkeletonTextSize, { line: string; gap: string }> = {
  sm: { line: "h-3", gap: "gap-1.5" },
  default: { line: "h-4", gap: "gap-2" },
  lg: { line: "h-5", gap: "gap-2.5" },
};

const MAX_LINES = 10;

type SkeletonTextProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** How many lines, from 1 to 10. Default 3. */
  lines?: number;
  /** The height of a line and the gap between them. Default is a 16 px line. */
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
 * after the one above it so the motion travels down as a wave. The lines are Skeletons, so the
 * whole block is hidden from assistive technology.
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
  const { line, gap } = LINE[size];
  const custom = {
    "--ok-skeleton-stagger": `${Math.max(stagger, 0)}ms`,
    ...style,
  } as React.CSSProperties;

  return (
    <div
      {...props}
      aria-hidden="true"
      data-slot="skeleton-text"
      className={cn("flex w-full flex-col", gap, className)}
      style={custom}
    >
      {Array.from({ length: count }, (_, index) => (
        <Skeleton
          key={index}
          animation={animation}
          speed={speed}
          className={cn(line, "w-full")}
          style={
            {
              "--ok-i": index,
              ...(count > 1 && index === count - 1 ? { inlineSize: lastLineWidth } : null),
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export { Skeleton, SkeletonText };
export type {
  SkeletonAnimation,
  SkeletonProps,
  SkeletonShape,
  SkeletonSize,
  SkeletonTextProps,
  SkeletonTextSize,
};
