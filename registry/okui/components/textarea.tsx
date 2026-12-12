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
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { CONTROL_SURFACE } from "@/lib/okui/control";
import { warnWhenUnnamed } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
type Variant = "outline" | "soft" | "bare";

// The same three looks as Input. `outline` is the edge and the light fill. `soft` has only a fill,
// and the edge comes back when the field is invalid. `bare` is the text alone, for a container that
// draws its own edge and shows the focus.
const VARIANT: Record<Variant, string> = {
  outline: "",
  soft: "border-transparent bg-muted hover:border-transparent hover:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_5%)] data-filled:bg-muted",
  bare: "rounded-none border-0 bg-transparent px-0 shadow-none hover:bg-transparent data-filled:bg-transparent [&:is([aria-invalid=true],[data-invalid])]:text-destructive",
};

// No halo unless `focusRing` is set, as on an Input. An outline field still takes the ring color on
// its edge when focused, which is its focus mark; soft and bare keep no edge, and an invalid soft
// field keeps its red one.
const QUIET_FOCUS: Record<Variant, string> = {
  outline: "focus-visible:outline-none!",
  soft: "focus-visible:outline-none! [&:not([aria-invalid=true],[data-invalid])]:focus-visible:border-transparent!",
  bare: "focus-visible:outline-none!",
};

// What `focusRing` puts back on a bare field: a rounded box with its inline padding, so the text
// does not touch the halo.
const BARE_RING = "rounded-(--ok-radius-control) px-2.5";

// A textarea has a minimum height, not a fixed one, so each size scales the minimum from
// `--ok-textarea-min`. The radius and the text follow the size as they do on an Input, and the
// maximum stays the token.
const SIZE: Record<Size, string> = {
  xs: "min-h-[calc(var(--ok-textarea-min)*0.75)] rounded-(--ok-radius-control-xs) px-2 py-1 md:text-xs",
  sm: "min-h-[calc(var(--ok-textarea-min)*0.875)] rounded-(--ok-radius-control-sm)",
  default: "min-h-(--ok-textarea-min)",
  lg: "min-h-[calc(var(--ok-textarea-min)*1.25)] rounded-(--ok-radius-control-lg)",
  xl: "min-h-[calc(var(--ok-textarea-min)*1.5)] rounded-(--ok-radius-control-xl) px-3 md:text-base",
  "2xl":
    "min-h-[calc(var(--ok-textarea-min)*1.75)] rounded-(--ok-radius-control-2xl) px-3.5 text-lg md:text-lg",
};

type TextareaProps = Omit<React.ComponentProps<typeof TextareaPrimitive>, "className"> & {
  className?: string;
  /** Fills the width of its container. Left out, it is `20rem` wide. */
  fullWidth?: boolean;
  /** The height: the minimum grows with the size, from `xs` to `2xl`. Default `"default"`. */
  size?: Size;
  /** The look: an edge and a light fill, a fill with no edge, or no box at all. Default
   * `"outline"`. */
  variant?: Variant;
  /** Shows the soft focus halo. Off by default for every variant, as on an `Input`. */
  focusRing?: boolean;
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
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  alwaysLeft = false,
  dir = alwaysLeft ? "ltr" : "auto",
  ref,
  ...props
}: TextareaProps) {
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const composed = useComposedRefs(ref, warnWhenUnnamed);
  return (
    <TextareaPrimitive
      ref={composed}
      dir={dir}
      data-variant={variant}
      autoResize={autoResize}
      className={cn(
        CONTROL_SURFACE,
        "ok-focus-field block min-w-0 overflow-y-auto px-2.5 py-1.5",
        fullWidth ? "w-full" : "w-80",
        "text-base placeholder:text-muted-foreground md:text-sm",
        SIZE[size],
        VARIANT[variant],
        !focusRing && QUIET_FOCUS[variant],
        variant === "bare" && focusRing && BARE_RING,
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
