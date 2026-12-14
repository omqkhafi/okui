// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  SegmentedControl as SegmentedControlPrimitive,
  SegmentedControlIndicator as SegmentedControlIndicatorPrimitive,
  SegmentedControlItem as SegmentedControlItemPrimitive,
} from "@ui-sdk/react/segmented-control";
import { LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { SourceIcon, type IconSource } from "@/components/okui/icon";
import { useBlockedPress } from "@/hooks/okui/use-blocked-press";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { CONTROL_FOCUS_INSET } from "@/lib/okui/look-maps";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// A segmented takes the look of the fields around it: `variant` and `focusRing` come from
// `useFieldLook`, so a page that sets them once (`FieldLookProvider`) gets a control that matches
// its inputs and selects. `solid` is a fourth look of its own, never inherited.
//
// Every look sets the same tokens on the root and the parts read them: the fill of the
// indicator, the line around it, its lit edges, the color of the checked text and its shadow.
// Class names are written out in full, since Tailwind finds classes by reading the source.
// The line is an inset ring and not a border, so the lit edges sit on the edge of the surface
// and not one pixel inside it. Ring, lit edges and lift are one list of shadows, so a look with
// none of one says `0 0 transparent`: `none` would void the list. The surface wears
// `inset-shadow-lit`; a look that wants the quieter edges or none says so in `--ok-lit`.
const VARIANT = {
  // A tinted track with a raised surface under the choice, and no edge anywhere: the surface and
  // its lift carry the state. The tint is of the text color, so it shows on a page, a card or a
  // popup alike. The surface is the page color in light, where the page is the lightest thing
  // there is. In dark the page is the darkest, and a surface of it would be a hole in the track,
  // so there it is lit: the color of the track with a tenth of the text color in it, wherever the
  // mode is dark (`--ok-dark`), one step above the track in any theme. It has no border, so it
  // wears the full lit edges.
  soft: [
    "bg-muted [--ok-seg-line:transparent]",
    "[--ok-seg-fill:color-mix(in_oklab,color-mix(in_oklab,var(--background),var(--muted)_calc(100%*var(--ok-dark))),var(--foreground)_calc(10%*var(--ok-dark)))]",
    "[--ok-seg-on:var(--foreground)] [--ok-seg-lift:var(--ok-shadow-sm)]",
  ].join(" "),
  // The edge belongs to the track, and the choice under it is the accent with no edge of its own:
  // an edge on both would be two boxes, one inside the other. The accent and the checked text
  // carry the state. It is what a field is without a variant.
  outline: [
    "ring-1 ring-inset ring-(--ok-edge) [--ok-seg-fill:var(--accent)] [--ok-seg-line:transparent]",
    "[--ok-seg-on:var(--accent-foreground)] [--ok-seg-lift:0_0_transparent]",
    "[--ok-lit:var(--ok-lit-bordered)]",
  ].join(" "),
  // No box anywhere: the choice is marked by a bar along the item and the text color of a checked
  // item, not by a second box. The bar is `--ok-seg-mark`, drawn by the surface of the item.
  bare: [
    "[--ok-seg-fill:transparent] [--ok-seg-line:transparent] [--ok-seg-mark:var(--foreground)]",
    "[--ok-seg-on:var(--foreground)] [--ok-seg-lift:0_0_transparent] [--ok-lit:0_0_transparent]",
  ].join(" "),
  // A tinted track and the primary color under the choice, for a state that must not be missed.
  solid: [
    "bg-muted [--ok-seg-fill:var(--primary)] [--ok-seg-line:var(--primary)]",
    "[--ok-seg-on:var(--primary-foreground)] [--ok-seg-lift:var(--ok-shadow-xs)]",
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
// The track scrolls when its items are wider than the room it has, so the quiet mark is drawn
// inside the item: an outline outside it would be cut by the edge of the track. It is the mark of
// the control's look, the same weight and color as a field's.
const ITEM_FOCUS_RING = "focus-visible:outline-none";

// What the items draw for the keyboard focus, chosen by the control from its own look.
const FocusContext = React.createContext<string>(CONTROL_FOCUS_INSET.outline);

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
  /** The look marks the choice with a bar (`bare`), not with a box. */
  marked: boolean;
};

// Without depth the choice is flat: no lit edge and no shadow under it. With it, the looks that
// rest the choice on the accent take the lightest shadow too.
const FLAT = "[--ok-lit:0_0_transparent] [--ok-seg-lift:0_0_transparent]";
const RAISED_EDGE = "[--ok-seg-lift:var(--ok-shadow-xs)]";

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

// The bar of the `bare` look, along the end of the item that faces the page: under it in a row,
// at the start of it in a stack. It is transparent in every other look.
const MARK = [
  "after:pointer-events-none after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-(--ok-seg-radius) after:bg-(--ok-seg-mark,transparent) after:content-['']",
  "group-data-[orientation=vertical]/segmented:after:inset-x-auto group-data-[orientation=vertical]/segmented:after:inset-y-2 group-data-[orientation=vertical]/segmented:after:start-0 group-data-[orientation=vertical]/segmented:after:bottom-auto group-data-[orientation=vertical]/segmented:after:h-auto group-data-[orientation=vertical]/segmented:after:w-0.5",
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
  "rounded-[calc(var(--ok-seg-radius)-var(--ok-seg-pad))] bg-(--ok-seg-fill) shadow-(--ok-seg-lift) inset-shadow-lit",
  "inset-ring inset-ring-(--ok-seg-line)",
  "transition-[top,inset-inline-start,width,height,background-color] duration-(--ok-dur-menu) ease-(--ok-ease-out)",
  // The SDK says `none` until the first choice, so a surface that follows the pointer glides
  // as soon as the pointer is on the control.
  "motion-reduce:transition-none data-[activation-direction=none]:not-group-hover/segmented:transition-none",
  "not-data-visible:opacity-0",
  "forced-colors:border forced-colors:border-[Highlight] forced-colors:bg-[Highlight]",
].join(" ");

// The wash under the pointer is one surface that glides from item to item, and under the checked
// one, whose own surface covers it. The UI SDK places it. It shows only while the pointer is on
// the control, so a choice made with the keys leaves nothing behind. Touch draws none.
const HOVER = [
  "pointer-events-none absolute -z-10",
  "top-(--segmented-control-indicator-top) ltr:start-(--segmented-control-indicator-left) rtl:start-(--segmented-control-indicator-right)",
  "h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width)",
  "rounded-[calc(var(--ok-seg-radius)-var(--ok-seg-pad))] bg-foreground/5",
  "opacity-0 group-hover/segmented:data-visible:opacity-100",
  "transition-[top,inset-inline-start,width,height,opacity] duration-(--ok-dur-menu) ease-(--ok-ease-out) motion-reduce:transition-none",
  "group-data-disabled/segmented:hidden group-data-readonly/segmented:hidden forced-colors:hidden",
].join(" ");

// The surface of the default look is a shared element of the control: the checked item renders
// it, so checking another item unmounts it there and mounts it there, and the shared `layoutId`
// glides it between the two real boxes on a spring, along either axis and in either direction of
// the page. It sits behind the text in the item's own stacking context, and it is there from the
// first render, so a control that starts with a value has nothing to animate in.
const PILL = [
  "pointer-events-none absolute inset-0 -z-10",
  "rounded-[calc(var(--ok-seg-radius)-var(--ok-seg-pad))] bg-(--ok-seg-fill) shadow-(--ok-seg-lift) inset-shadow-lit",
  "inset-ring inset-ring-(--ok-seg-line)",
  "forced-colors:border forced-colors:border-[Highlight] forced-colors:bg-[Highlight]",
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
      className={cn(PILL, pill.marked && MARK)}
      transition={pill.reduced ? { duration: 0 } : SPRING_GLIDE}
    />
  );
}

// An item is a button on the track. The checked one takes the color the look names, and the others
// the muted text color until they are pointed at. The wash behind a pointed item is the control's
// gliding one; an item draws its own only where there is none (`ITEM_WASH`). A blocked item (disabled or read-only) does not
// answer to the pointer, and a press on it plays the nudge.
const ITEM = [
  "ok-press ok-nudge relative isolate inline-flex h-(--ok-seg-item) min-w-(--ok-seg-item) select-none items-center justify-center gap-1.5",
  "whitespace-nowrap rounded-[calc(var(--ok-seg-radius)-var(--ok-seg-pad))] px-3 text-muted-foreground outline-transparent",
  "[--ok-press-scale:var(--ok-press-scale-surface)]",
  "transition-[color,background-color,transform] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  "data-checked:text-(--ok-seg-on) forced-colors:data-checked:text-[HighlightText]",
  "not-data-checked:not-data-disabled:not-data-readonly:hover:text-foreground",
  "data-readonly:active:transform-none! data-readonly:cursor-default",
  "data-disabled:pointer-events-none",
  // A disabled control dims as a whole; an item that is disabled by itself dims alone.
  "[[data-slot=segmented-control]:not([data-disabled])>&]:data-disabled:opacity-50",
  "data-[icon-only]:px-0 group-data-[orientation=vertical]/segmented:justify-start",
  // Where the surface can be dragged, a touch that starts on it moves it along the track and
  // scrolls the page only across it. The item that was pressed stays pressed for the whole drag,
  // so it gives up its press scale once the surface has left it.
  "group-data-drag/segmented:data-checked:[touch-action:pan-y]",
  "group-data-drag/segmented:group-data-[orientation=vertical]/segmented:data-checked:[touch-action:pan-x]",
  "group-data-dragging/segmented:active:transform-none!",
].join(" ");

const ITEM_WASH = "not-data-checked:not-data-disabled:not-data-readonly:hover:bg-foreground/5";

const ITEM_SLOT = "[data-slot=segmented-control-item]";

// Dragging the surface. A press on the checked item takes hold of it, and from then until the
// release the item under the pointer is the checked one: each item the pointer crosses is pressed
// as a click would press it, so the value changes on the way, with its callback, its feedback and
// the right to cancel, and the surface glides after the pointer. Only the position along the track
// counts, so the pointer may wander off the control, and past an end the last item holds. Disabled
// items are passed over, and a control that is disabled or read-only is not dragged. A press
// anywhere else is a plain click, as before.
//
// A click this code sends is not one the browser made, so the UI SDK reports its source as
// `programmatic`, which makes no feedback. `sending` is up while such a click is handled, and the
// change it causes is then reported as `drag`, by pointer: each item crossed plays a small tick,
// which is not the detent a press plays.
function useDragToCheck(
  enabled: boolean,
  sending: React.RefObject<boolean>,
): React.RefCallback<HTMLDivElement> {
  return React.useCallback(
    (control) => {
      if (!control || !enabled) return;
      let release: (() => void) | undefined;
      const down = (press: PointerEvent) => {
        if (press.button !== 0 || control.matches("[data-disabled], [data-readonly]")) return;
        const held = press.target instanceof Element ? press.target.closest(ITEM_SLOT) : null;
        if (!held || !control.contains(held) || !held.hasAttribute("data-checked")) return;
        const vertical = control.getAttribute("data-orientation") === "vertical";
        // The item the surface was last sent to. The attribute is not read for it: the page
        // draws the change a moment after the press, and the pointer moves again before that.
        let last: Element = held;
        const move = (event: PointerEvent) => {
          if (event.pointerId !== press.pointerId) return;
          const at = vertical ? event.clientY : event.clientX;
          let over: HTMLElement | undefined;
          let gap = Infinity;
          for (const item of control.querySelectorAll<HTMLElement>(ITEM_SLOT)) {
            const box = item.getBoundingClientRect();
            const from = vertical ? box.top : box.left;
            const to = vertical ? box.bottom : box.right;
            const away = at < from ? from - at : at > to ? at - to : 0;
            if (away < gap) {
              gap = away;
              over = item;
            }
          }
          if (!over || over === last || over.hasAttribute("data-disabled")) return;
          last = over;
          control.setAttribute("data-dragging", "");
          sending.current = true;
          over.dispatchEvent(
            new PointerEvent("click", {
              bubbles: true,
              cancelable: true,
              composed: true,
              detail: 1,
              pointerId: event.pointerId,
              pointerType: event.pointerType,
              clientX: event.clientX,
              clientY: event.clientY,
            }),
          );
          sending.current = false;
          // The focus goes with the choice, as it does on a click.
          over.focus({ preventScroll: true });
        };
        const end = (event?: PointerEvent) => {
          if (event && event.pointerId !== press.pointerId) return;
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", end);
          document.removeEventListener("pointercancel", end);
          control.removeAttribute("data-dragging");
          release = undefined;
        };
        release?.();
        release = () => end();
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", end);
        document.addEventListener("pointercancel", end);
      };
      control.addEventListener("pointerdown", down);
      return () => {
        control.removeEventListener("pointerdown", down);
        release?.();
      };
    },
    [enabled, sending],
  );
}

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
  /** An icon, drawn before the text. With no text, give the item an `aria-label`. */
  icon?: IconSource;
};

/** One choice. Its `value` is what the control holds when it is checked. */
function SegmentedItem({ className, icon, children, ref, ...props }: SegmentedItemProps) {
  const blocked = useBlockedPress();
  const composed = useComposedRefs(ref, blocked, warnWhenItemUnnamed);
  const focus = React.useContext(FocusContext);
  // Where the items draw the surface, the control also draws the gliding wash.
  const washed = React.useContext(PillContext) !== null;
  const iconOnly = Boolean(icon) && (children === undefined || children === null);
  return (
    <SegmentedControlItemPrimitive
      ref={composed}
      data-icon-only={iconOnly ? "" : undefined}
      className={cn(ITEM, !washed && ITEM_WASH, focus, className)}
      {...props}
    >
      {(state) => (
        <>
          {state.checked ? <Checked /> : null}
          {icon ? <SourceIcon source={icon} size={16} /> : null}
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
  icon?: IconSource;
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
  /** A press on the checked item drags the surface, and each item it is moved over is checked. On by default. */
  drag?: boolean;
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
  drag = true,
  options,
  orientation,
  onValueChange,
  children,
  ref,
  ...props
}: SegmentedProps<T>) {
  const emit = useFeedback();
  const sending = React.useRef(false);
  const dragged = useDragToCheck(drag, sending);
  const composed = useComposedRefs(ref, warnWhenUnnamed, dragged);
  const { variant, focusRing, depth } = useFieldLook({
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
  const marked = look === "bare";
  const pill = React.useMemo(
    () => (drawn ? { id, reduced, marked } : null),
    [drawn, id, reduced, marked],
  );

  const handleChange: NonNullable<SegmentedProps<T>["onValueChange"]> = (value, details) => {
    onValueChange?.(value, details);
    // One event per choice. A reset, a restored value or a controller is not a choice, and neither
    // is a change the page canceled. A choice made by dragging the surface is `drag`, a step
    // passed under a held pointer, and not the `select` of a press.
    if (details.canceled || value === null) return;
    if (sending.current) return emit("drag", { source: "pointer" });
    const source = feedbackSource(details.source);
    if (source) emit("select", { source });
  };

  return (
    <FocusContext.Provider
      value={
        ring === "ring" ? ITEM_FOCUS_RING : CONTROL_FOCUS_INSET[look === "solid" ? "outline" : look]
      }
    >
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
              data-drag={drag ? "" : undefined}
              className={cn(
                ROOT,
                VARIANT[look],
                !depth && FLAT,
                depth && look === "outline" && RAISED_EDGE,
                RING[ring],
                SIZE[size],
                fullWidth && "w-full",
                className,
              )}
              onValueChange={handleChange}
              {...props}
            >
              {drawn ? (
                <SegmentedControlIndicatorPrimitive
                  followHover
                  className={HOVER}
                  // A slot of its own: it is not the surface under the choice.
                  render={(wash) => <span {...wash} data-slot="segmented-control-hover" />}
                />
              ) : null}
              {indicator && followHover ? (
                <SegmentedIndicator followHover className={marked ? MARK : undefined} />
              ) : null}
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
