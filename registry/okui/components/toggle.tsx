// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui toggle and toggle-group components.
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
  Toggle as TogglePrimitive,
  ToggleGroup as ToggleGroupPrimitive,
} from "@ui-sdk/react/toggle";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { useBlockedPress } from "@/hooks/okui/use-blocked-press";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { controlSize } from "@/lib/okui/control";
import { CONTROL_FOCUS } from "@/lib/okui/look-maps";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// The touch target of a size: the hit minimum, laid over the button as an invisible layer.
const HIT = "pointer-coarse:after:min-h-(--ok-hit-min) pointer-coarse:after:min-w-(--ok-hit-min)";

// What a Toggle keeps of its own at each of its three sizes: the corner, and a width no smaller than
// its height, so one with only an icon is a square. Height, padding, gap, icon and text come from
// the control bundle of the same size (`controlSize`), as they do on a Button.
const SHAPE = {
  sm: "[--ok-radius-self:var(--ok-radius-control-sm)] min-w-(--ok-control-sm)",
  md: "min-w-(--ok-control-md)",
  lg: "[--ok-radius-self:var(--ok-radius-control-lg)] min-w-(--ok-control-lg)",
} as const;

function sized(size: keyof typeof SHAPE) {
  const { height, px, gap, icon, text } = controlSize(size);
  // A toggle with only an icon has no side padding: the square is its minimum width.
  return [SHAPE[size], height, px, gap, icon, text, "has-[>svg:only-child]:px-0", HIT].join(" ");
}

// UI SDK marks a pressed toggle with `data-pressed`. The style is flat: no edge and no shadow, so
// on and off differ in two ways at once: off is quiet ink, on is full ink on a fill (the primary
// color for solid). Every fill is a wash of the text color, so the steps (hover, on, on under the
// pointer) hold on the page, a card and a card's footer. Someone who asks for more contrast, or
// uses forced colors, gets an edge back.
const toggleVariants = cva(
  [
    "group/toggle ok-press ok-hover ok-nudge ok-text relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap",
    "rounded-[var(--ok-radius-self,var(--ok-radius-control))] font-medium outline-transparent",
    "[--ok-hover-overlay:color-mix(in_oklab,currentColor_6%,transparent)] [--ok-press-overlay:color-mix(in_oklab,currentColor_10%,transparent)]",
    // Off is quiet; the pointer or the keyboard brings the ink up.
    "not-data-pressed:text-muted-foreground not-data-pressed:hover:text-foreground not-data-pressed:focus-visible:text-foreground",
    "transition-[transform,background-color,color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    "pointer-coarse:after:absolute pointer-coarse:after:inset-0 pointer-coarse:after:m-auto pointer-coarse:after:size-full pointer-coarse:after:content-['']",
    "contrast-more:data-pressed:ring-2 contrast-more:data-pressed:ring-inset contrast-more:data-pressed:ring-foreground",
    "forced-colors:border forced-colors:data-pressed:border-2 forced-colors:data-pressed:border-[Highlight]",
    CONTROL_FOCUS.soft,
    "data-disabled:pointer-events-none data-disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        default: "bg-transparent text-foreground data-pressed:bg-foreground/12",
        // A soft fill at rest, so the control reads as a button before it is pressed.
        soft: "bg-foreground/6 text-foreground data-pressed:bg-foreground/15",
        // Pressed is the strongest fill, the primary one, for a state that must not be missed.
        solid:
          "bg-transparent text-foreground data-pressed:bg-primary data-pressed:text-primary-foreground",
      },
      size: { sm: sized("sm"), default: sized("md"), lg: sized("lg") },
      /** Fills the width of its container. */
      fullWidth: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "default", size: "default", fullWidth: false },
  },
);

type ToggleVariants = VariantProps<typeof toggleVariants>;

// What a toggle takes from the group around it: its look, and the fact that the group, not the
// toggle, reports a change.
const GroupContext = React.createContext<ToggleVariants | null>(null);

// A toggle with no text and no name is silent to a screen reader.
const warnWhenToggleUnnamed = (toggle: HTMLButtonElement | null) => {
  if (!toggle) return;
  const named =
    toggle.hasAttribute("aria-label") ||
    toggle.hasAttribute("aria-labelledby") ||
    Boolean(toggle.textContent?.trim());
  if (!named) warnOnce("toggleNeedsLabel");
};

// A group is named by itself, or by the fieldset with a legend that it sits in.
const warnWhenGroupUnnamed = (group: HTMLDivElement | null) => {
  if (!group) return;
  const named =
    group.hasAttribute("aria-label") ||
    group.hasAttribute("aria-labelledby") ||
    Boolean(group.closest("fieldset")?.querySelector(":scope > legend"));
  if (!named) warnOnce("toggleGroupNeedsLabel");
};

type ToggleProps = Omit<React.ComponentProps<typeof TogglePrimitive>, "className" | "render"> &
  ToggleVariants & { className?: string };

/**
 * A button that stays pressed. Use `aria-label` when it holds only an icon, and keep the label
 * the same in both states: a screen reader says whether it is pressed. In a `ToggleGroup` it takes
 * `variant` and `size` from the group, and the group decides whether it is pressed.
 */
function Toggle({
  className,
  variant,
  size,
  fullWidth,
  ref,
  onPressedChange,
  ...props
}: ToggleProps) {
  const group = React.useContext(GroupContext);
  const emit = useFeedback();
  const blocked = useBlockedPress();
  const composed = useComposedRefs(ref, blocked, warnWhenToggleUnnamed);
  const handlePressedChange: NonNullable<ToggleProps["onPressedChange"]> = (pressed, details) => {
    onPressedChange?.(pressed, details);
    // A toggle in a group does not report: the group does, once, and says which event it is.
    if (group) return;
    // One event per activation. A controller is not one, and neither is a change the page canceled.
    const source = feedbackSource(details.source);
    if (!source || details.canceled) return;
    emit("toggle", { source, on: pressed });
  };

  return (
    <TogglePrimitive
      ref={composed}
      data-variant={variant ?? group?.variant ?? "default"}
      data-size={size ?? group?.size ?? "default"}
      className={cn(
        toggleVariants({
          variant: variant ?? group?.variant,
          size: size ?? group?.size,
          fullWidth,
        }),
        className,
      )}
      onPressedChange={handlePressedChange}
      {...props}
    />
  );
}

/** A toggle for use inside a `ToggleGroup`. It is a `Toggle` that needs a `value`. */
function ToggleGroupItem(props: ToggleProps & { value: string }) {
  return <Toggle {...props} />;
}

// A group that is joined (`spacing` 0) is one bar: the items keep the rounding of the outer
// corners only. In forced colors, where each has an edge, neighbors share it. All of it is written
// with the flow, so it reads the same in both directions of the page.
const GROUP = [
  "group/toggle-group flex w-fit items-stretch gap-(--ok-toggle-gap) data-[orientation=vertical]:flex-col",
  "*:focus-visible:relative *:focus-visible:z-10",
  "data-joined:data-[orientation=horizontal]:[&>[data-slot=toggle]:not(:last-child)]:rounded-e-none",
  "data-joined:data-[orientation=horizontal]:[&>[data-slot=toggle]:not(:first-child)]:rounded-s-none",
  "data-joined:data-[orientation=horizontal]:[&>[data-slot=toggle]:not(:first-child)]:border-s-0",
  "data-joined:data-[orientation=vertical]:[&>[data-slot=toggle]:not(:last-child)]:rounded-b-none",
  "data-joined:data-[orientation=vertical]:[&>[data-slot=toggle]:not(:first-child)]:rounded-t-none",
  "data-joined:data-[orientation=vertical]:[&>[data-slot=toggle]:not(:first-child)]:border-t-0",
].join(" ");

type ToggleGroupProps<T extends string = string> = Omit<
  React.ComponentProps<typeof ToggleGroupPrimitive<T>>,
  "className" | "render"
> &
  ToggleVariants & {
    className?: string;
    /** The space between items, in steps of 0.25rem. `0` joins them into one bar. */
    spacing?: number;
    /** Fills the width of its container, and its items share it equally in a row. */
    fullWidth?: boolean;
  };

/**
 * Toggles that share one value, with one tab stop and arrow keys between them (swapped in
 * RTL). One may be pressed at a time unless `multiple`, and a pressed one can be
 * pressed again to clear it unless `deselectable` is `false`. Name it with `aria-label` or
 * `aria-labelledby`.
 */
function ToggleGroup<T extends string = string>({
  className,
  variant = "default",
  size = "default",
  spacing = 1,
  fullWidth = false,
  multiple,
  value,
  defaultValue,
  onValueChange,
  ref,
  style,
  ...props
}: ToggleGroupProps<T>) {
  const emit = useFeedback();
  const composed = useComposedRefs(ref, warnWhenGroupUnnamed);
  // What the group held before a change, for the direction of a press in a group of several.
  const last = React.useRef<readonly string[]>(value ?? defaultValue ?? []);
  const context = React.useMemo(() => ({ variant, size }), [variant, size]);
  const gap = {
    "--ok-toggle-gap": `calc(var(--spacing, 0.25rem) * ${spacing})`,
  } as React.CSSProperties;

  const handleChange: NonNullable<ToggleGroupProps<T>["onValueChange"]> = (next, details) => {
    const before = value ?? last.current;
    last.current = next;
    onValueChange?.(next, details);
    // One event per activation. A controller is not one, and neither is a change the page canceled.
    const source = feedbackSource(details.source);
    if (!source || details.canceled) return;
    if (multiple) emit("toggle", { source, on: next.length > before.length });
    // One at a time is a choice, as in a Radio. Clearing it is the one press that chooses
    // nothing, so it is the toggle going off.
    else if (next.length > 0) emit("select", { source });
    else emit("toggle", { source, on: false });
  };

  return (
    <GroupContext.Provider value={context}>
      <ToggleGroupPrimitive<T>
        ref={composed}
        data-variant={variant}
        data-size={size}
        data-joined={spacing === 0 ? "" : undefined}
        style={(state) => ({ ...gap, ...(typeof style === "function" ? style(state) : style) })}
        className={cn(
          GROUP,
          fullWidth && "w-full data-[orientation=horizontal]:*:flex-1",
          className,
        )}
        multiple={multiple}
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleChange}
        {...props}
      />
    </GroupContext.Provider>
  );
}

export { Toggle, ToggleGroup, ToggleGroupItem, toggleVariants };
export type { ToggleGroupProps, ToggleProps };
