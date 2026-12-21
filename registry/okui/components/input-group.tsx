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

import { InputGroup as InputGroupPrimitive } from "@ui-sdk/react/input";
import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { InputControl } from "@/components/okui/input-control";
import { InputGroupProvider, useInputGroup } from "@/components/okui/input-context";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { controlSize, fieldFocus } from "@/lib/okui/control";
import {
  groupedFieldClass,
  GROUP_VARIANT,
  INPUT_STEP,
  INPUT_TOKENS,
  type NativeTextFieldProps,
} from "@/lib/okui/input-core";
import type { TextRules } from "@/lib/okui/text-rules";
import { cn } from "@/lib/utils";
import type { FieldSize } from "@/lib/okui/inset";

export { GROUP_VARIANT };

function groupSize(size: FieldSize) {
  const { height, text, icon } = controlSize(INPUT_STEP[size]);
  return [height, text, icon, INPUT_TOKENS[size]].join(" ");
}

/** Size and width of an Input group, level with a control of the same size. */
export const inputGroupVariants = cva(
  [
    "group/input-group relative flex w-full min-w-0 flex-wrap items-center",
    "[--ok-edge:var(--border-strong,var(--border))] [--ok-radius-outer:var(--ok-radius-control)] [--ok-inset:var(--ok-chip-room)]",
    "has-[>[data-align^=block]]:h-auto has-[>[data-slot=textarea]]:h-auto",
    // The control gives up its own start padding to an addon that sits before it.
    "has-[>[data-align=inline-start]]:[&>[data-slot=input]]:ps-(--ok-input-gap)",
    "has-[>[data-align=inline-end]]:[&>[data-slot=input]]:pe-(--ok-input-gap)",
    "has-[>[data-align=inline-start]]:[&>[data-slot=input-wrap]]:ps-(--ok-input-gap)",
    "has-[>[data-align=inline-end]]:[&>[data-slot=input-wrap]]:pe-(--ok-input-gap)",
    "[&>[data-slot=textarea]]:min-w-0 [&>[data-slot=textarea]]:flex-1 [&>[data-slot=textarea]]:rounded-none [&>[data-slot=textarea]]:border-0 [&>[data-slot=textarea]]:bg-transparent [&>[data-slot=textarea]]:shadow-none [&>[data-slot=textarea]]:outline-none [&>[data-slot=textarea]]:focus-visible:outline-none",
  ],
  {
    variants: {
      /** Fills the width of its container. Left out, the group is as wide as its content. */
      fullWidth: { true: "", false: "inline-flex w-80" },
      size: {
        xs: groupSize("xs"),
        sm: groupSize("sm"),
        default: groupSize("default"),
        lg: groupSize("lg"),
        xl: groupSize("xl"),
        "2xl": groupSize("2xl"),
      },
    },
    defaultVariants: { size: "default", fullWidth: false },
  },
);

/** Props of the Input group root. */
export type InputGroupProps = Omit<React.ComponentProps<typeof InputGroupPrimitive>, "className"> &
  VariantProps<typeof inputGroupVariants> & {
    className?: string;
    variant?: FieldVariant;
    focusRing?: boolean;
    focusLine?: boolean;
  };

/**
 * A field with addons: the group draws the box, the fill and the keyboard focus mark.
 */
export function InputGroup({
  className,
  size = "default",
  fullWidth = false,
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  children,
  ...props
}: InputGroupProps) {
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const resolvedSize = size ?? "default";
  return (
    <InputGroupProvider size={resolvedSize} variant={variant}>
      <InputGroupPrimitive
        data-size={resolvedSize}
        data-variant={variant}
        className={cn(
          inputGroupVariants({ size: resolvedSize, fullWidth: fullWidth ?? false }),
          GROUP_VARIANT[variant],
          fieldFocus("within", variant, { focusRing, focusLine }),
          className,
        )}
        {...props}
      >
        {children}
      </InputGroupPrimitive>
    </InputGroupProvider>
  );
}

/** Props of the control of a group. Size and look come from the group. */
export type InputGroupInputProps = Omit<
  NativeTextFieldProps,
  "size" | "variant" | "focusRing" | "focusLine" | "fullWidth"
> &
  TextRules & {
    type?: React.HTMLInputTypeAttribute;
  };

/**
 * The control of a group. The group draws the fill and the ring, and sets the size.
 */
export function InputGroupInput({ className, ...props }: InputGroupInputProps) {
  const group = useInputGroup();
  const size = group?.size ?? "default";
  return <InputControl className={cn(groupedFieldClass(size), className)} {...props} />;
}

const inputGroupAddonVariants = cva(
  "ok-text flex shrink-0 cursor-text items-center justify-center gap-(--ok-input-gap) font-medium text-muted-foreground select-none",
  {
    variants: {
      align: {
        "inline-start":
          "-order-1 ps-(--ok-input-px) has-[>button,>a]:ps-(--ok-chip-room) [&>button]:rounded-inner [&>a]:rounded-inner",
        "inline-end":
          "order-1 pe-(--ok-input-px) has-[>button,>a]:pe-(--ok-chip-room) [&>button]:rounded-inner [&>a]:rounded-inner",
        "block-start": "-order-2 w-full basis-full justify-start px-(--ok-input-px) pt-2",
        "block-end": "order-2 w-full basis-full justify-start px-(--ok-input-px) pb-2",
      },
    },
    defaultVariants: { align: "inline-start" },
  },
);

export { inputGroupAddonVariants };

/**
 * An addon of a group: an icon, a button, or text. Write it after the control so Tab reaches the
 * control first; `align` places it.
 */
export function InputGroupAddon({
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

/** Text of an addon, or any element given to `render`. */
export function InputGroupText({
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
          "ok-text flex items-center gap-(--ok-input-gap) text-muted-foreground [&_svg]:pointer-events-none",
          className,
        ),
      },
      props,
    ),
    render,
  );
}
