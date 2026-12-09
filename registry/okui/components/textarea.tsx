// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui textarea component.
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

import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea";
import * as React from "react";

import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { CONTROL_SURFACE } from "@/lib/okui/control";
import { warnWhenUnnamed } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

type TextareaProps = Omit<React.ComponentProps<typeof TextareaPrimitive>, "className"> & {
  className?: string;
  /** Fills the width of its container. Left out, it is `20rem` wide. */
  fullWidth?: boolean;
  /** Keeps the text reading left to right and at the left, whatever the language of the page or of
   * what is typed. For code, JSON or a list of links. Off by default: the direction follows what is
   * typed. An explicit `dir` wins. */
  alwaysLeft?: boolean;
};

// Grows with its text from a minimum to a maximum, both from tokens, then scrolls. Free text, so
// its direction follows what is typed. There is no counter: a counter is a line of text in the
// group around it.
function Textarea({
  className,
  autoResize = true,
  fullWidth = false,
  alwaysLeft = false,
  dir = alwaysLeft ? "ltr" : "auto",
  ref,
  ...props
}: TextareaProps) {
  const composed = useComposedRefs(ref, warnWhenUnnamed);
  return (
    <TextareaPrimitive
      ref={composed}
      dir={dir}
      autoResize={autoResize}
      className={cn(
        CONTROL_SURFACE,
        "ok-focus-field block min-h-(--ok-textarea-min) min-w-0 overflow-y-auto px-2.5 py-1.5",
        fullWidth ? "w-full" : "w-80",
        "text-base placeholder:text-muted-foreground md:text-sm",
        autoResize ? "max-h-(--ok-textarea-max) resize-none" : "resize-y",
        // Empty, a field that follows what is typed has nothing to follow, and the browser reads
        // that as left to right. It follows the page until there is text.
        dir === "auto" && "not-data-filled:[direction:inherit]",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
export type { TextareaProps };
