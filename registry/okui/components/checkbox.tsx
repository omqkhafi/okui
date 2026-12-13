// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui checkbox component.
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
  Checkbox as CheckboxPrimitive,
  CheckboxGroup as CheckboxGroupPrimitive,
  CheckboxIndicator as CheckboxIndicatorPrimitive,
} from "@ui-sdk/react/checkbox";
import * as React from "react";

import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useBlockedPress } from "@/hooks/okui/use-blocked-press";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { CHOICE_SIZE, CHOICE_SURFACE } from "@/lib/okui/choice";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { CONTROL_FOCUS_EDGED } from "@/lib/okui/look-maps";
import { cn } from "@/lib/utils";

type Size = keyof typeof CHOICE_SIZE;

type CheckboxProps = Omit<
  React.ComponentProps<typeof CheckboxPrimitive>,
  "className" | "children" | "render"
> & {
  className?: string;
  /** Box size from the tokens: 14, 16 or 20 px. Left out, it follows the group, else 16 px. */
  size?: Size;
};

// The check and the dash are drawn here, not through Icon, so the draw-on is a transition on the
// path itself. `pathLength` makes every path one unit long, so one dash length fits all sizes.
// The indicator carries the states: UI SDK sets data-starting-style on its first frame after a
// change and data-ending-style while it leaves, and a checkbox that renders checked never gets
// them, so nothing animates on first render. Reduced motion shortens every duration to 1 ms.
const DRAW = [
  "[stroke-dasharray:1_2] [stroke-dashoffset:0]",
  "transition-[stroke-dashoffset] duration-(--ok-dur-check) ease-(--ok-ease-out)",
].join(" ");

const INDICATOR = [
  "group/mark pointer-events-none inline-flex size-full items-center justify-center text-primary-foreground",
  "transition-[opacity,scale] duration-(--ok-dur-swap-in) ease-(--ok-ease-out)",
  "data-starting-style:scale-50 data-starting-style:opacity-0",
  "data-ending-style:scale-50 data-ending-style:opacity-0 data-ending-style:duration-(--ok-dur-swap-out)",
].join(" ");

function Mark() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-full"
    >
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        pathLength={1}
        className={cn(
          DRAW,
          "group-data-starting-style/mark:[stroke-dashoffset:1] group-data-indeterminate/mark:[stroke-dashoffset:1]",
        )}
      />
      <path
        d="M4 8H12"
        pathLength={1}
        className={cn(
          DRAW,
          "group-data-starting-style/mark:[stroke-dashoffset:1] group-not-data-indeterminate/mark:[stroke-dashoffset:1]",
        )}
      />
    </svg>
  );
}

/**
 * A box that is checked, unchecked or indeterminate. Compose its label and description with
 * Field: there are no `label` or `description` props. In a `CheckboxGroup` it takes its `value`
 * from the group; with `parent` it stands for the whole group.
 */
function Checkbox({ className, size, ref, onCheckedChange, ...props }: CheckboxProps) {
  const { variant: look } = useFieldLook({});
  const emit = useFeedback();
  const blocked = useBlockedPress();
  const composed = useComposedRefs(ref, blocked);

  const handleChange: NonNullable<CheckboxProps["onCheckedChange"]> = (checked, details) => {
    onCheckedChange?.(checked, details);
    // One event per activation. A reset, a restored value or a controller is not one, and neither
    // is a change the page canceled.
    const source = feedbackSource(details.source);
    if (!source || details.canceled) return;
    emit("toggle", { source, on: checked === true });
  };

  return (
    <CheckboxPrimitive
      ref={composed}
      data-size={size}
      className={cn(
        CHOICE_SURFACE,
        CONTROL_FOCUS_EDGED[look],
        "rounded-(--ok-radius-check)",
        size && CHOICE_SIZE[size],
        className,
      )}
      onCheckedChange={handleChange}
      {...props}
    >
      <CheckboxIndicatorPrimitive className={INDICATOR}>
        <Mark />
      </CheckboxIndicatorPrimitive>
    </CheckboxPrimitive>
  );
}

type CheckboxGroupProps = Omit<React.ComponentProps<typeof CheckboxGroupPrimitive>, "className"> & {
  className?: string;
};

/**
 * Checkboxes that share one list of checked values. Name it with a Field, an `aria-label` or
 * `aria-labelledby`. Pass `allValues` so a `parent` checkbox is right on the server too.
 */
function CheckboxGroup({
  className,
  value,
  defaultValue,
  onValueChange,
  ...props
}: CheckboxGroupProps) {
  const emit = useFeedback();
  // What the list was before a change, for the direction of a press.
  const last = React.useRef<readonly string[]>(value ?? defaultValue ?? []);

  const handleChange: NonNullable<CheckboxGroupProps["onValueChange"]> = (next, details) => {
    const before = value ?? last.current;
    last.current = next;
    onValueChange?.(next, details);
    // A checkbox in a group, and the parent, change the group's list and not their own state, so
    // the group reports the press: once, with `on` saying whether the list grew.
    const source = feedbackSource(details.source);
    if (!source || details.canceled) return;
    emit("toggle", { source, on: next.length > before.length });
  };

  return (
    <CheckboxGroupPrimitive
      className={cn("flex flex-col gap-3", className)}
      value={value}
      defaultValue={defaultValue}
      onValueChange={handleChange}
      {...props}
    />
  );
}

export { Checkbox, CheckboxGroup };
export type { CheckboxGroupProps, CheckboxProps };
