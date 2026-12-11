// SPDX-License-Identifier: Apache-2.0
"use client";

import type { IconSvgElement } from "@hugeicons/react";
import {
  SegmentedControl as SegmentedControlPrimitive,
  SegmentedControlIndicator as SegmentedControlIndicatorPrimitive,
  SegmentedControlItem as SegmentedControlItemPrimitive,
} from "@ui-sdk/react/segmented-control";
import { LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { useBlockedPress } from "@/hooks/okui/use-blocked-press";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// A segmented takes the look of the fields around it: `variant` and `focusRing` come from
// `useFieldLook`, so a page that sets them once (`FieldLookProvider`) gets a control that matches
// its inputs and selects. `solid` is a fourth look of its own, never inherited.
//
// Every look sets the same four tokens on the root and the parts read them: the fill of the
// indicator, the line around it, the color of the checked text, and the edge of the track.
// Class names are written out in full, since Tailwind finds classes by reading the source.
const VARIANT = {
  // A tinted track with a raised surface under the choice, and no edge anywhere: the surface and
  // its lift carry the state. The tint is of the text color, so it shows on a page, a card or a
  // popup alike.
  soft: [
    "bg-muted [--ok-seg-fill:var(--background)] [--ok-seg-line:transparent]",
    "[--ok-seg-on:var(--foreground)] [--ok-seg-lift:0_1px_2px_0_rgb(0_0_0/0.08)]",
  ].join(" "),
  // An edge around an empty track, and the accent under the choice, which has its own edge: the
  // fill alone would not carry the state to everyone. It is what a field is without a variant.
  outline: [
    "ring-1 ring-inset ring-(--ok-edge) [--ok-seg-fill:var(--accent)] [--ok-seg-line:var(--ok-edge)]",
    "[--ok-seg-on:var(--accent-foreground)] [--ok-seg-lift:none]",
  ].join(" "),
  // No box around the track: the accent under the choice, with its edge, is all there is.
  bare: [
    "[--ok-seg-fill:var(--accent)] [--ok-seg-line:var(--ok-edge)]",
    "[--ok-seg-on:var(--accent-foreground)] [--ok-seg-lift:none]",
  ].join(" "),
  // A tinted track and the primary color under the choice, for a state that must not be missed.
  solid: [
    "bg-muted [--ok-seg-fill:var(--primary)] [--ok-seg-line:var(--primary)]",
    "[--ok-seg-on:var(--primary-foreground)] [--ok-seg-lift:none]",
  ].join(" "),
} as const;

// The size is the height of the whole control, one of the control tokens, and the radius that goes
// with it. The items are as tall as what the padding leaves, and round by that much less.
const SIZE = {
  sm: "[--ok-seg-h:var(--ok-control-sm)] [--ok-seg-radius:var(--ok-radius-control-sm)] text-[0.8rem]",
  default: "[--ok-seg-h:var(--ok-control-md)] [--ok-seg-radius:var(--ok-radius-control)] text-sm",
  lg: "[--ok-seg-h:var(--ok-control-lg)] [--ok-seg-radius:var(--ok-radius-control-lg)] text-sm",
} as const;

type Variant = keyof typeof VARIANT;

// The keyboard focus of the control: by default the ring of any button, drawn on the item. With
// `focusRing` it is the soft halo of a field, drawn around the whole control, and the item keeps
// none of its own.
const RING = {
  quiet: "",
  ring: "has-[[data-slot=segmented-control-item]:focus-visible]:ring-(--ok-ring-color) has-[[data-slot=segmented-control-item]:focus-visible]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]",
} as const;
// The track scrolls when its items are wider than the room it has, so the quiet ring is drawn
// inside the item: an outline outside it would be cut by the edge of the track.
const ITEM_FOCUS = {
  quiet: "ok-focus-ring focus-visible:-outline-offset-2",
  ring: "focus-visible:outline-none",
} as const;

const FocusContext = React.createContext<keyof typeof RING>("quiet");

// Motion loads on demand, as in Radio: the glide needs its layout features, which arrive
// after the first paint. Until then the surface is simply under the checked item.
// A little softer than the swap spring of a dot: the surface crosses a whole item, so it takes a
// beat longer and settles without a visible bounce. It can be interrupted at any moment, and a
// second press turns it around from where it is.
const SPRING_GLIDE = { type: "spring", stiffness: 280, damping: 30, mass: 1 } as const;

const loadFeatures = () => import("motion/react").then((mod) => mod.domMax);

type PillContext = {
  /** Names the shared layout of this control, so two controls on a page never trade surfaces. */
  id: string;
  reduced: boolean;
};

// Set when the surface is drawn by the items (the default); null when it is the SDK's indicator,
// which is what `followHover` and `indicator={false}` use.
const PillContext = React.createContext<PillContext | null>(null);
type Size = keyof typeof SIZE;

// The items run along the flow: a row of equal columns, or a stack. A row follows the direction of
// the page, so the first item is at the start of the line and the arrow keys swap in RTL.
const ROOT = [
  "group/segmented relative isolate inline-grid w-fit max-w-full grid-flow-col auto-cols-[minmax(max-content,1fr)] gap-0.5",
  "p-(--ok-seg-pad) [--ok-seg-pad:0.125rem] [--ok-edge:var(--border-strong,var(--border))]",
  "[--ok-seg-item:calc(var(--ok-seg-h)-2*var(--ok-seg-pad))]",
  "rounded-(--ok-seg-radius) font-medium",
  "data-[orientation=vertical]:grid-flow-row data-[orientation=vertical]:auto-cols-auto",
  // In a narrow place a row scrolls along its own axis instead of spilling out, without a bar.
  "data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  "data-disabled:opacity-50",
  "aria-invalid:shadow-[0_0_0_1px_var(--destructive)] in-data-invalid:shadow-[0_0_0_1px_var(--destructive)]",
].join(" ");

// The indicator is a box the SDK places: it writes where the checked item is into six variables,
// measured from the control, and this draws a surface there. A row reads from the left in one
// direction and the right in the other, so each direction takes its own distance. It slides on an
// ease, never on the first placement (the SDK says `none` then), and not at all under reduced
// motion. Until it has a position it is not drawn: on a page rendered by the server it has none.
const INDICATOR = [
  "pointer-events-none absolute -z-10",
  "top-(--segmented-control-indicator-top) ltr:start-(--segmented-control-indicator-left) rtl:start-(--segmented-control-indicator-right)",
  "h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width)",
  "rounded-[calc(var(--ok-seg-radius)-var(--ok-seg-pad))] bg-(--ok-seg-fill) shadow-(--ok-seg-lift)",
  "border border-(--ok-seg-line)",
  "transition-[top,inset-inline-start,width,height,background-color] duration-(--ok-dur-menu) ease-(--ok-ease-out)",
  "motion-reduce:transition-none data-[activation-direction=none]:transition-none",
  "not-data-visible:opacity-0",
  "forced-colors:border-[Highlight] forced-colors:bg-[Highlight]",
].join(" ");

// The surface of the default look is a shared element of the control: the checked item renders
// it, so checking another item unmounts it there and mounts it there, and the shared `layoutId`
// glides it between the two real boxes on a spring, along either axis and in either direction of
// the page. It sits behind the text in the item's own stacking context, and it is there from the
// first render, so a control that starts with a value has nothing to animate in.
const PILL = [
  "pointer-events-none absolute inset-0 -z-10",
  "rounded-[calc(var(--ok-seg-radius)-var(--ok-seg-pad))] bg-(--ok-seg-fill) shadow-(--ok-seg-lift)",
  "border border-(--ok-seg-line)",
  "forced-colors:border-[Highlight] forced-colors:bg-[Highlight]",
].join(" ");

// What an item holds while it is checked: the surface, and the job of bringing the item into view
// inside its own track when the track scrolls, whether it was checked by a click, a controller or a
// restored value. The page is never scrolled for it, and focus already does this for the keys.
function Checked() {
  const pill = React.useContext(PillContext);
  const reduced = useReducedMotion() ?? false;
  const mark = React.useRef<HTMLSpanElement | null>(null);
  React.useEffect(() => {
    const item = mark.current?.parentElement;
    const track = item?.parentElement;
    if (!item || !track || track.scrollWidth <= track.clientWidth) return;
    const edge = track.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    const by =
      box.left < edge.left
        ? box.left - edge.left
        : box.right > edge.right
          ? box.right - edge.right
          : 0;
    if (by !== 0) track.scrollBy({ left: by, behavior: reduced ? "auto" : "smooth" });
  }, [reduced]);
  if (!pill) return <span ref={mark} hidden />;
  return (
    <m.span
      ref={mark}
      aria-hidden="true"
      layoutId={`${pill.id}-pill`}
      className={PILL}
      transition={pill.reduced ? { duration: 0 } : SPRING_GLIDE}
    />
  );
}

// An item is a button on the track. The checked one takes the color the look names, and the others
// the muted text color until they are pointed at. A blocked item (disabled or read-only) does not
// answer to the pointer, and a press on it plays the nudge.
const ITEM = [
  "ok-press ok-nudge relative isolate inline-flex h-(--ok-seg-item) min-w-(--ok-seg-item) select-none items-center justify-center gap-1.5",
  "whitespace-nowrap rounded-[calc(var(--ok-seg-radius)-var(--ok-seg-pad))] px-3 text-muted-foreground outline-transparent",
  "[--ok-press-scale:var(--ok-press-scale-surface)]",
  "transition-[color,background-color,transform] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  "data-checked:text-(--ok-seg-on) forced-colors:data-checked:text-[HighlightText]",
  "not-data-checked:not-data-disabled:not-data-readonly:hover:bg-foreground/5",
  "not-data-checked:not-data-disabled:not-data-readonly:hover:text-foreground",
  "data-readonly:active:transform-none! data-readonly:cursor-default",
  "data-disabled:pointer-events-none",
  // A disabled control dims as a whole; an item that is disabled by itself dims alone.
  "[[data-slot=segmented-control]:not([data-disabled])>&]:data-disabled:opacity-50",
  "data-[icon-only]:px-0 group-data-[orientation=vertical]/segmented:justify-start",
].join(" ");

const warnWhenUnnamed = (control: HTMLDivElement | null) => {
  if (!control) return;
  const named =
    control.hasAttribute("aria-label") ||
    control.hasAttribute("aria-labelledby") ||
    Boolean(control.closest("fieldset")?.querySelector(":scope > legend"));
  if (!named) warnOnce("segmentedNeedsName");
};

const warnWhenItemUnnamed = (item: HTMLButtonElement | null) => {
  if (!item) return;
  const named =
    item.hasAttribute("aria-label") ||
    item.hasAttribute("aria-labelledby") ||
    Boolean(item.textContent?.trim());
  if (!named) warnOnce("segmentedItemNeedsLabel");
};

type SegmentedIndicatorProps = Omit<
  React.ComponentProps<typeof SegmentedControlIndicatorPrimitive>,
  "className" | "render"
> & { className?: string };

/**
 * The surface that slides to the checked item. `Segmented` draws one itself; use this only
 * with `indicator={false}`, to place it among your own children.
 */
function SegmentedIndicator({ className, ...props }: SegmentedIndicatorProps) {
  return <SegmentedControlIndicatorPrimitive className={cn(INDICATOR, className)} {...props} />;
}

type SegmentedItemProps = Omit<
  React.ComponentProps<typeof SegmentedControlItemPrimitive>,
  "className" | "render" | "children"
> & {
  className?: string;
  children?: React.ReactNode;
  /** A Hugeicons icon, drawn before the text. With no text, give the item an `aria-label`. */
  icon?: IconSvgElement;
};

/** One choice. Its `value` is what the control holds when it is checked. */
function SegmentedItem({ className, icon, children, ref, ...props }: SegmentedItemProps) {
  const blocked = useBlockedPress();
  const composed = useComposedRefs(ref, blocked, warnWhenItemUnnamed);
  const focus = React.useContext(FocusContext);
  const iconOnly = Boolean(icon) && (children === undefined || children === null);
  return (
    <SegmentedControlItemPrimitive
      ref={composed}
      data-icon-only={iconOnly ? "" : undefined}
      className={cn(ITEM, ITEM_FOCUS[focus], className)}
      {...props}
    >
      {(state) => (
        <>
          {state.checked ? <Checked /> : null}
          {icon ? <Icon icon={icon} size={16} /> : null}
          {children}
        </>
      )}
    </SegmentedControlItemPrimitive>
  );
}

/** What `options` takes for one item, for a control that needs no markup of its own. */
type SegmentedOption<T extends string = string> = {
  value: T;
  /** The text of the item. */
  label?: React.ReactNode;
  icon?: IconSvgElement;
  disabled?: boolean;
  /** The name of an item that has an icon and no `label`. */
  "aria-label"?: string;
};

type SegmentedProps<T extends string = string> = Omit<
  React.ComponentProps<typeof SegmentedControlPrimitive<T>>,
  "className" | "render" | "children"
> & {
  className?: string;
  children?: React.ReactNode;
  /**
   * `outline` (an edge, the accent), `soft` (a tinted track, a raised surface), `bare` (no box) or
   * `solid` (the primary color). Left out, it follows the fields around it, like an Input.
   */
  variant?: Variant;
  /** Draws the soft halo of a field around the control while an item has the keyboard focus. Off by default. */
  focusRing?: boolean;
  /** The height of the control: `sm`, `default` or `lg`. */
  size?: Size;
  /** Fills the width of its container, and its items share it equally. */
  fullWidth?: boolean;
  /** Draws the surface that glides to the checked item. Turn it off to place `SegmentedIndicator` yourself. */
  indicator?: boolean;
  /** The surface follows the item under the pointer (drawn by the UI SDK), and goes back to the checked one on leaving. */
  followHover?: boolean;
  /** The items, as data. Give children instead for markup of your own. */
  options?: readonly SegmentedOption<T>[];
};

/**
 * One choice out of a few, as a row of buttons with a surface that slides to the checked one. It is
 * a radio group: one value, one tab stop, and arrow keys that check the next item (swapped in
 * RTL), Home and End. Name it with a Field label, an `aria-label` or `aria-labelledby`. Give it
 * `name` to submit the value with a form. It is built on the Segmented of UI SDK.
 */
function Segmented<T extends string = string>({
  className,
  variant: ownVariant,
  focusRing: ownRing,
  size = "default",
  fullWidth = false,
  indicator = true,
  followHover,
  options,
  orientation,
  onValueChange,
  children,
  ref,
  ...props
}: SegmentedProps<T>) {
  const emit = useFeedback();
  const composed = useComposedRefs(ref, warnWhenUnnamed);
  const { variant, focusRing } = useFieldLook({
    variant: ownVariant === "solid" ? undefined : ownVariant,
    focusRing: ownRing,
  });
  const look: Variant = ownVariant === "solid" ? "solid" : variant;
  const ring = focusRing ? "ring" : "quiet";
  const id = React.useId();
  const reduced = useReducedMotion() ?? false;
  // The items draw the surface, unless it follows the pointer (which the SDK's indicator does) or
  // the page places the indicator itself.
  const drawn = indicator && !followHover;
  const pill = React.useMemo(() => (drawn ? { id, reduced } : null), [drawn, id, reduced]);

  const handleChange: NonNullable<SegmentedProps<T>["onValueChange"]> = (value, details) => {
    onValueChange?.(value, details);
    // One event per choice. A reset, a restored value or a controller is not a choice, and neither
    // is a change the page canceled.
    const source = feedbackSource(details.source);
    if (!source || details.canceled || value === null) return;
    emit("select", { source });
  };

  return (
    <FocusContext.Provider value={ring}>
      <PillContext.Provider value={pill}>
        <LazyMotion features={loadFeatures}>
          <MotionConfig reducedMotion="user">
            <SegmentedControlPrimitive<T>
              ref={composed}
              render={(rootProps) => (
                // `layoutScroll` tells the glide that this track scrolls, so the surface is
                // measured from where the items really are and does not jump after a scroll.
                <m.div {...(rootProps as React.ComponentProps<typeof m.div>)} layoutScroll />
              )}
              orientation={orientation}
              data-variant={look}
              data-size={size}
              data-full-width={fullWidth ? "" : undefined}
              className={cn(
                ROOT,
                VARIANT[look],
                RING[ring],
                SIZE[size],
                fullWidth && "w-full",
                className,
              )}
              onValueChange={handleChange}
              {...props}
            >
              {indicator && followHover ? <SegmentedIndicator followHover /> : null}
              {options
                ? options.map((option) => (
                    <SegmentedItem
                      key={option.value}
                      value={option.value}
                      icon={option.icon}
                      disabled={option.disabled}
                      aria-label={option["aria-label"]}
                    >
                      {option.label}
                    </SegmentedItem>
                  ))
                : null}
              {children}
            </SegmentedControlPrimitive>
          </MotionConfig>
        </LazyMotion>
      </PillContext.Provider>
    </FocusContext.Provider>
  );
}

export { Segmented, SegmentedIndicator, SegmentedItem };
export { createSegmentedControlController as createSegmentedController } from "@ui-sdk/react/segmented-control";
export type { SegmentedControlController as SegmentedController } from "@ui-sdk/react/segmented-control";
export type { SegmentedItemProps, SegmentedOption, SegmentedProps };
