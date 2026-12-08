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

// One 1 px line from the border token. A horizontal one is a block as wide as its container. A
// vertical one takes the height of its row (`self-stretch`), and is a 1em line on its own, so it
// also sits between words of running text, centered on the line. The two sets are chosen by
// `orientation` and are plain classes, so a `className` such as `h-0.5` replaces the thickness.
const LINE = "bg-border forced-colors:bg-[CanvasText]";
const HORIZONTAL = "block h-px w-full";
const VERTICAL = "inline-block min-h-[1em] w-px shrink-0 self-stretch align-middle";

type SeparatorProps = Omit<React.ComponentProps<typeof SeparatorPrimitive>, "className"> & {
  className?: string;
};

/**
 * A line between groups of content. It is announced as a separator unless it is `decorative`,
 * which is the default (see `SEPARATOR_DECORATIVE`). It is never focusable and has no motion.
 * It does not replace the separators of ButtonGroup or Field.
 */
function Separator({
  className,
  orientation = "horizontal",
  decorative = SEPARATOR_DECORATIVE,
  ...props
}: SeparatorProps) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      decorative={decorative}
      className={cn(LINE, orientation === "vertical" ? VERTICAL : HORIZONTAL, className)}
      {...props}
    />
  );
}

export { Separator, SEPARATOR_DECORATIVE };
export type { SeparatorProps };
