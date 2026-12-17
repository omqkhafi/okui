// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui separator component.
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

import { Separator as SeparatorPrimitive } from "@ui-sdk/react/separator";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * What `decorative` is when you do not pass it. A decorative separator is hidden from assistive
 * technology (`role="none"`); a semantic one is announced as a separator with its orientation.
 * This is the one place to change the default for every Separator in the project.
 */
const SEPARATOR_DECORATIVE = true;

// Component token (rule 13): `--ok-separator-line` is the color of the line, the border token until
// `strong` asks for the strong one. A dashed or dotted line draws its border in it too.
//
// One 1 px line. A horizontal one is a block as wide as its container. A vertical one takes the
// height of its row (`self-stretch`), and is a 1em line on its own, so it also sits between words of
// running text, centered on the line (an em has no token: it is the height of the text around it).
// The two sets are chosen by `orientation` and are plain classes, so a `className` such as `h-0.5`
// replaces the thickness and `bg-primary` the color.
const TOKENS = "[--ok-separator-line:var(--border)]";
const LINE = "bg-(--ok-separator-line) forced-colors:bg-[CanvasText]";
const HORIZONTAL = "block h-px w-full";
const VERTICAL = "inline-block min-h-[1em] w-px shrink-0 self-stretch align-middle";

type SeparatorProps = Omit<React.ComponentProps<typeof SeparatorPrimitive>, "className"> & {
  className?: string;
  /** The line: solid (the default), dashed or dotted. */
  variant?: "solid" | "dashed" | "dotted";
  /** The strong border color, for a line that has to stand out. */
  strong?: boolean;
  /** Words in the line, like "or". A horizontal separator only; the lines run to each side of it. */
  label?: React.ReactNode;
  /** Where the words sit: at the start, the middle or the end of the line, in the writing direction. */
  labelAlign?: "start" | "center" | "end";
};

// A dashed or dotted line is a border, so it has no fill of its own.
const DRAWN = {
  dashed: {
    horizontal: "h-0 border-0 border-t border-dashed border-(--ok-separator-line) bg-transparent",
    vertical: "w-0 border-0 border-s border-dashed border-(--ok-separator-line) bg-transparent",
  },
  dotted: {
    horizontal: "h-0 border-0 border-t border-dotted border-(--ok-separator-line) bg-transparent",
    vertical: "w-0 border-0 border-s border-dotted border-(--ok-separator-line) bg-transparent",
  },
} as const;
const STRONG = "[--ok-separator-line:var(--border-strong,var(--border))]";

/**
 * A line between groups of content. It is announced as a separator unless it is `decorative`,
 * which is the default (see `SEPARATOR_DECORATIVE`). It is never focusable and has no motion.
 * It does not replace the separators of ButtonGroup or Field. With `label` the words sit in the
 * line, and the lines on each side follow `decorative` while the words are read as text.
 */
function Separator({
  className,
  orientation = "horizontal",
  decorative = SEPARATOR_DECORATIVE,
  variant = "solid",
  strong = false,
  label,
  labelAlign = "center",
  ...props
}: SeparatorProps) {
  const line = (extra?: string) => (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      decorative={decorative}
      className={cn(
        TOKENS,
        LINE,
        orientation === "vertical" ? VERTICAL : HORIZONTAL,
        variant !== "solid" && DRAWN[variant][orientation],
        strong && STRONG,
        extra,
        extra ? undefined : className,
      )}
      {...(extra ? {} : props)}
    />
  );
  if (label === undefined || label === null || orientation === "vertical") return line();
  return (
    <div
      data-slot="separator-label"
      className={cn("flex w-full items-center gap-3 text-sm text-muted-foreground", className)}
    >
      {labelAlign === "start" ? line("w-6 shrink-0") : line("min-w-0 flex-1")}
      <span className="shrink-0">{label}</span>
      {labelAlign === "end" ? line("w-6 shrink-0") : line("min-w-0 flex-1")}
    </div>
  );
}

export { Separator, SEPARATOR_DECORATIVE };
export type { SeparatorProps };
