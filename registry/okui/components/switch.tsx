// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui switch component.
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
  Switch as SwitchPrimitive,
  SwitchThumb as SwitchThumbPrimitive,
} from "@ui-sdk/react/switch";
import { LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { useBlockedPress } from "@/hooks/okui/use-blocked-press";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { CONTROL_DEPTH, CONTROL_FOCUS_EDGED } from "@/lib/okui/look-maps";
import { CHOICE_DISABLED, CHOICE_HIT, CHOICE_INVALID } from "@/lib/okui/choice";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { SPRING_PRESS } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

// The size is three tokens set on the switch: the track, its height and the thumb. Class names are
// written out in full, since Tailwind finds classes by reading the source.
const SWITCH_SIZE = {
  sm: "[--ok-switch-width:var(--ok-switch-width-sm)] [--ok-switch-height:var(--ok-switch-height-sm)] [--ok-switch-thumb:var(--ok-switch-thumb-sm)]",
  default:
    "[--ok-switch-width:var(--ok-switch-width-md)] [--ok-switch-height:var(--ok-switch-height-md)] [--ok-switch-thumb:var(--ok-switch-thumb-md)]",
  lg: "[--ok-switch-width:var(--ok-switch-width-lg)] [--ok-switch-height:var(--ok-switch-height-lg)] [--ok-switch-thumb:var(--ok-switch-thumb-lg)]",
} as const;

type Size = keyof typeof SWITCH_SIZE;

// The track: a flat fill with no edge (a transparent border keeps the size, and under more contrast the edge returns), a fill that changes color over ~200 ms, and a padding that leaves the
// thumb centered whatever the size (none at 24x14 and 32x18, 3 px at 48x28). The press target is
// the choice one: at least 24 px, 44 px on a coarse pointer, around a track that stays compact.
// There is no press scale here: the thumb answers the press, below.
const TRACK = [
  "group/switch ok-nudge relative inline-flex shrink-0 items-center outline-transparent",
  "h-(--ok-switch-height) w-(--ok-switch-width) rounded-(--ok-radius-full)",
  "p-[calc((var(--ok-switch-height)-var(--ok-switch-thumb)-2px)/2)]",
  "[--ok-edge:var(--border-strong,var(--border))] border border-transparent bg-foreground/45 contrast-more:border-(--ok-edge)",
  "transition-[background-color,border-color,box-shadow] duration-(--ok-dur-switch) ease-(--ok-ease-out)",
  CHOICE_HIT,
  "data-checked:border-primary data-checked:bg-primary",
  "not-data-readonly:hover:bg-foreground/55",
  "not-data-readonly:data-checked:hover:border-primary/90 not-data-readonly:data-checked:hover:bg-primary/90",
  CHOICE_INVALID,
  CHOICE_DISABLED,
].join(" ");

// The thumb sits at the start of the track when off and at the end when on, by an auto margin on
// the side it travels toward, so the flow decides the side and a RTL page needs nothing.
// A press widens it toward where it is going: it stays flush on its own side and grows into the
// auto margin. Read-only and disabled switches do not squish, since they will not change.
const THUMB = [
  "pointer-events-none flex items-center justify-center h-(--ok-switch-thumb) w-(--ok-switch-thumb) shrink-0 rounded-(--ok-radius-full)",
  "data-unchecked:me-auto data-unchecked:bg-background data-checked:ms-auto data-checked:bg-primary-foreground",
  "[transition:width_var(--ok-dur-press)_var(--ok-ease-out),background-color_var(--ok-dur-switch)_var(--ok-ease-out)]",
  "group-not-data-readonly/switch:group-not-data-disabled/switch:group-active/switch:w-[calc(var(--ok-switch-thumb)*var(--ok-switch-squish))]",
].join(" ");

// Motion loads on demand, as in Radio: the glide needs its layout features, which arrive
// after the first paint. Until then the thumb is simply where the markup puts it.
const loadFeatures = () => import("motion/react").then((mod) => mod.domMax);

type SwitchProps = Omit<React.ComponentProps<typeof SwitchPrimitive>, "className" | "render"> & {
  className?: string;
  /** Track size from the tokens: 24x14, 32x18 or 48x28 px. */
  size?: Size;
};

type SwitchThumbProps = Omit<
  React.ComponentProps<typeof SwitchThumbPrimitive>,
  "className" | "render"
> & { className?: string };

/**
 * The thumb. `Switch` renders one by itself; pass your own as a child to put something in it,
 * such as a spinner while a change is saving. It travels on a spring with Motion's `layout`, in
 * the direction of the page, and under reduced motion it is simply at the other end.
 */
function SwitchThumb({ className, ...props }: SwitchThumbProps) {
  const { depth } = useFieldLook({});
  const reduced = useReducedMotion() ?? false;
  return (
    <SwitchThumbPrimitive
      className={cn(THUMB, depth && CONTROL_DEPTH, className)}
      render={(rendered) => {
        const { style, ...rest } = rendered as React.ComponentProps<"span">;
        return (
          <m.span
            {...(rest as unknown as React.ComponentProps<typeof m.span>)}
            layout
            // Motion corrects the stretch of a glide only for a radius it knows about.
            style={{ ...style, borderRadius: 9999 }}
            transition={reduced ? { duration: 0 } : SPRING_PRESS}
          />
        );
      }}
      {...props}
    />
  );
}

/**
 * A setting that is on or off, and takes effect at once. Put its text in a `label`, or compose it
 * with Field: there are no `label` or `description` props. It submits `value` (default `"on"`)
 * under `name` while on, and nothing while off.
 */
function Switch({
  className,
  size = "default",
  ref,
  onCheckedChange,
  children,
  ...props
}: SwitchProps) {
  const { variant: look } = useFieldLook({});
  const emit = useFeedback();
  const blocked = useBlockedPress();
  const composed = useComposedRefs(ref, blocked);

  const handleChange: NonNullable<SwitchProps["onCheckedChange"]> = (checked, details) => {
    onCheckedChange?.(checked, details);
    // One event per activation. A reset, a restored value or a controller is not one, and neither
    // is a change the page canceled. A press that is blocked never gets here.
    const source = feedbackSource(details.source);
    if (!source || details.canceled) return;
    emit("toggle", { source, on: checked });
  };

  return (
    <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion="user">
        <SwitchPrimitive
          ref={composed}
          data-size={size}
          className={cn(TRACK, CONTROL_FOCUS_EDGED[look], SWITCH_SIZE[size], className)}
          onCheckedChange={handleChange}
          {...props}
        >
          {children ?? <SwitchThumb />}
        </SwitchPrimitive>
      </MotionConfig>
    </LazyMotion>
  );
}

export { Switch, SwitchThumb };
export type { SwitchProps, SwitchThumbProps };
