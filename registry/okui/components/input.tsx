// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui input and input-group components.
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

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import {
  Input as InputPrimitive,
  InputClear as InputClearPrimitive,
  InputGroup as InputGroupPrimitive,
} from "@ui-sdk/react/input";
import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { BARE_CONTROL, CONTROL_SURFACE, GROUP_SURFACE } from "@/lib/okui/control";
import { normalizeDigitsRef } from "@/lib/okui/digits";
import { useFeedback } from "@/lib/okui/feedback";
import { warnWhenUnnamed } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

type Size = "sm" | "default" | "lg";

// The heights are the control tokens, so an Input, a Button and a group sit level at every size.
const HEIGHT: Record<Size, string> = {
  sm: "h-(--ok-control-sm) rounded-(--ok-radius-control-sm)",
  default: "h-(--ok-control-md)",
  lg: "h-(--ok-control-lg) rounded-(--ok-radius-control-lg)",
};

// Text that is language follows what is typed. An address, a number or a code is not language:
// it reads left to right and sits at the page's start edge (see data-ok-ltr in foundation.css).
// Dates and times stay native, and so does anything else the browser draws itself.
const IDENTITY_TYPES = new Set(["email", "url", "tel", "number", "password"]);
const FREE_TYPES = new Set(["text", "search"]);
const IDENTITY_MODES = new Set(["numeric", "decimal", "tel", "email", "url"]);

function directionOf(
  type: string,
  inputMode: string | undefined,
  autoComplete: string | undefined,
): "auto" | "ltr" | undefined {
  if (IDENTITY_TYPES.has(type)) return "ltr";
  if (!FREE_TYPES.has(type)) return undefined;
  if ((inputMode && IDENTITY_MODES.has(inputMode)) || autoComplete?.includes("one-time-code")) {
    return "ltr";
  }
  return "auto";
}

type InputProps = Omit<React.ComponentProps<typeof InputPrimitive>, "className" | "size"> & {
  className?: string;
  /** Height from the control tokens: 28, 32 or 36 px. */
  size?: Size;
  /** Turns typed Eastern Arabic digits into Western ones. On by default for `type="tel"`. */
  normalizeDigits?: boolean;
};

// The input itself, without the edge, shared by Input and the control of a group.
function InputControl({
  type = "text",
  dir,
  inputMode,
  autoComplete,
  normalizeDigits = type === "tel",
  ref,
  ...props
}: Omit<InputProps, "size">) {
  const composed = useComposedRefs(
    ref,
    warnWhenUnnamed,
    normalizeDigits ? normalizeDigitsRef : null,
  );
  const direction = dir ?? directionOf(type, inputMode, autoComplete);
  return (
    <InputPrimitive
      ref={composed}
      type={type}
      dir={direction}
      data-ok-ltr={direction === "ltr" ? "" : undefined}
      inputMode={inputMode}
      autoComplete={autoComplete}
      {...props}
    />
  );
}

// The native editor of an input centers text by the font's own ascent and descent, which sat the
// words about a pixel below those of a button of the same height. 2 px at the bottom brings them
// level (measured in Estedad, in Chromium and Firefox, in Latin and in Arabic).
const TEXT = "pb-0.5 text-base placeholder:text-muted-foreground md:text-sm";
const FILE = "file:me-2 file:border-0 file:bg-transparent file:text-sm file:font-medium";

function Input({ className, size = "default", ...props }: InputProps) {
  return (
    <InputControl
      className={cn(
        CONTROL_SURFACE,
        "ok-focus-ring w-full min-w-0 px-2.5",
        TEXT,
        FILE,
        HEIGHT[size],
        className,
      )}
      {...props}
    />
  );
}

const inputGroupVariants = cva(
  [
    GROUP_SURFACE,
    "group/input-group relative flex w-full min-w-0 flex-wrap items-center",
    // A block addon or a textarea makes the group as tall as its content.
    "has-[>[data-align^=block]]:h-auto has-[>[data-slot=textarea]]:h-auto",
    // The control gives up its own start padding to an addon that sits before it.
    "has-[>[data-align=inline-start]]:[&>[data-slot=input]]:ps-1.5",
    "has-[>[data-align=inline-end]]:[&>[data-slot=input]]:pe-1.5",
    // A textarea in the group is styled by its slot, as a button is in a button group.
    "[&>[data-slot=textarea]]:min-w-0 [&>[data-slot=textarea]]:flex-1 [&>[data-slot=textarea]]:rounded-none [&>[data-slot=textarea]]:border-0 [&>[data-slot=textarea]]:bg-transparent [&>[data-slot=textarea]]:shadow-none [&>[data-slot=textarea]]:outline-none [&>[data-slot=textarea]]:focus-visible:outline-none",
  ],
  {
    variants: {
      size: { sm: HEIGHT.sm, default: HEIGHT.default, lg: HEIGHT.lg },
    },
    defaultVariants: { size: "default" },
  },
);

function InputGroup({
  className,
  size = "default",
  ...props
}: Omit<React.ComponentProps<typeof InputGroupPrimitive>, "className"> &
  VariantProps<typeof inputGroupVariants> & { className?: string }) {
  return (
    <InputGroupPrimitive
      data-size={size}
      className={cn(inputGroupVariants({ size }), className)}
      {...props}
    />
  );
}

// The control of a group. The group draws the edge, the fill and the ring.
function InputGroupInput({ className, ...props }: Omit<InputProps, "size">) {
  return <InputControl className={cn(BARE_CONTROL, "h-full px-2.5", TEXT, className)} {...props} />;
}

// Where an addon sits is its `order`, not its place in the markup. Write it after the control so
// Tab reaches the control first in both directions, and the addon still draws where `align` says.
const inputGroupAddonVariants = cva(
  "ok-text flex shrink-0 cursor-text items-center justify-center gap-2 text-sm font-medium text-muted-foreground select-none [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start": "order-[-1] ps-2.5",
        "inline-end": "order-1 pe-2.5",
        "block-start": "order-[-2] w-full basis-full justify-start px-2.5 pt-2",
        "block-end": "order-2 w-full basis-full justify-start px-2.5 pb-2",
      },
    },
    defaultVariants: { align: "inline-start" },
  },
);

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      {...props}
    />
  );
}

function InputGroupText({
  className,
  render,
  ...props
}: React.ComponentProps<"span"> & { render?: RenderProp }) {
  return renderElement(
    "span",
    mergeProps(
      { "data-slot": "input-group-text" },
      {
        className: cn(
          "ok-text flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          className,
        ),
      },
      props,
    ),
    render,
  );
}

// An empty field has nothing to clear, so the button is not rendered then. Its name comes from the
// messages, and a press is heard through the feedback seam like any other press.
function InputClear({
  className,
  children,
  "aria-label": label,
  onPointerDown,
  onClick,
  ...props
}: Omit<React.ComponentProps<typeof InputClearPrimitive>, "className"> & { className?: string }) {
  const messages = useMessages();
  const emit = useFeedback();
  return (
    <InputClearPrimitive
      aria-label={label ?? messages.clear}
      className={cn(
        "ok-press ok-focus-ring ok-hover relative order-1 me-1 inline-flex size-(--ok-control-xs) shrink-0 items-center justify-center rounded-(--ok-radius-control) text-muted-foreground transition-colors hover:text-foreground",
        "pointer-coarse:after:absolute pointer-coarse:after:inset-0 pointer-coarse:after:m-auto pointer-coarse:after:size-full pointer-coarse:after:min-h-(--ok-control-xs) pointer-coarse:after:min-w-(--ok-control-xs) pointer-coarse:after:content-['']",
        className,
      )}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented && event.button === 0) emit("press", { source: "pointer" });
      }}
      onClick={(event) => {
        onClick?.(event);
        // A pointer press was heard when it began. A click with no pointer is the keyboard or an
        // assistive technology.
        if (!event.defaultPrevented && event.detail === 0) emit("press", { source: "keyboard" });
      }}
      {...props}
    >
      {children ?? <Icon icon={Cancel01Icon} className="size-3.5" />}
    </InputClearPrimitive>
  );
}

export {
  Input,
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  inputGroupAddonVariants,
  inputGroupVariants,
};
export type { InputProps };
