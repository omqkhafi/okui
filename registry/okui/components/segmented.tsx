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
import { controlSize, type ControlSize } from "@/lib/okui/control";
import { CONTROL_FOCUS_INSET } from "@/lib/okui/look-maps";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// Component tokens (rule 13), set on the root by its size and variant, read by the parts:
//
//   --ok-segmented-h       the height of the control: the `--ok-control-<size>` of its size
//   --ok-segmented-radius  the corner of the track: the control radius of its size
//   --ok-segmented-pad     the room between the track and an item, and between two items
//   --ok-segmented-item    the height of an item: what the padding leaves of the control
//   --ok-segmented-fill    what is drawn under the checked item
//   --ok-segmented-on      the ink of the checked item
//
// The style is flat: a track of the muted fill and, under the checked item, a wash of the text color
// one step above it, so the choice is told by a fill and by full ink on it, and by nothing else. No
// edge, no shadow, no depth. Under more contrast the choice gets a ring back, and in forced colors
// it takes the highlight. `solid` puts the primary color under the choice, for a state that must
// not be missed. Class names are written out in full, since Tailwind finds classes by reading the
// source.
const VARIANT = {
  default: "bg-muted [--ok-segmented-fill:var(--ok-fill-3)] [--ok-segmented-on:var(--foreground)]",
  solid:
    "bg-muted [--ok-segmented-fill:var(--primary)] [--ok-segmented-on:var(--primary-foreground)]",
} as const;

// The size is the height of the whole control and the radius that goes with it, from the control
// ladder. What an item is made of (its side padding, gap, icon and text) is the bundle of the same
// size (`controlSize`), put on each item. Items are as tall as what the padding leaves, and round by
// that much less (`rounded-inner`).
const SIZE = {
  xs: "[--ok-segmented-h:var(--ok-control-xs)] [--ok-segmented-radius:var(--ok-radius-control-xs)]",
  sm: "[--ok-segmented-h:var(--ok-control-sm)] [--ok-segmented-radius:var(--ok-radius-control-sm)]",
  default:
    "[--ok-segmented-h:var(--ok-control-md)] [--ok-segmented-radius:var(--ok-radius-control)]",
  lg: "[--ok-segmented-h:var(--ok-control-lg)] [--ok-segmented-radius:var(--ok-radius-control-lg)]",
  xl: "[--ok-segmented-h:var(--ok-control-xl)] [--ok-segmented-radius:var(--ok-radius-control-xl)]",
  "2xl":
    "[--ok-segmented-h:var(--ok-control-2xl)] [--ok-segmented-radius:var(--ok-radius-control-2xl)]",
} as const;

type Variant = keyof typeof VARIANT;
type Size = keyof typeof SIZE;

/** The control size each `size` prop is: `default` is the middle of the ladder. */
const LADDER: Record<Size, ControlSize> = {
  xs: "xs",
  sm: "sm",
  default: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
};

// The size the items read: the bundle of the control around them.
const SizeContext = React.createContext<ControlSize>("md");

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

// The items run along the flow: a row of equal columns, or a stack. A row follows the direction of
// the page, so the first item is at the start of the line and the arrow keys swap in RTL. The
// invalid state tints the track toward the destructive color.
const ROOT = [
  "group/segmented ok-text relative isolate inline-grid w-fit max-w-full grid-flow-col auto-cols-[minmax(max-content,1fr)] gap-(--ok-segmented-pad)",
  "p-(--ok-segmented-pad) [--ok-segmented-pad:0.125rem]",
  "[--ok-segmented-item:calc(var(--ok-segmented-h)-2*var(--ok-segmented-pad))]",
  "[--ok-radius-outer:var(--ok-segmented-radius)] [--ok-inset:var(--ok-segmented-pad)]",
  "rounded-(--ok-segmented-radius) font-medium",
  "data-[orientation=vertical]:grid-flow-row data-[orientation=vertical]:auto-cols-auto",
  // In a narrow place a row scrolls along its own axis instead of spilling out, without a bar.
  "data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  "data-disabled:opacity-50",
  "aria-invalid:bg-destructive/10 in-data-invalid:bg-destructive/10",
  "forced-colors:border",
].join(" ");

// The indicator is a box the SDK places: it writes where the checked item is into six variables,
// measured from the control, and this draws a surface there. A row reads from the left in one
// direction and the right in the other, so each direction takes its own distance. It slides on an
// ease, never on the first placement (the SDK says `none` then), and not at all under reduced
// motion. Until it has a position it is not drawn: on a page rendered by the server it has none.
const INDICATOR = [
  "pointer-events-none absolute -z-(--ok-z-raised) rounded-inner",
  "top-(--segmented-control-indicator-top) ltr:start-(--segmented-control-indicator-left) rtl:start-(--segmented-control-indicator-right)",
  "h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width)",
  "bg-(--ok-segmented-fill) contrast-more:ring-2 contrast-more:ring-inset contrast-more:ring-foreground",
  "transition-[top,inset-inline-start,width,height,background-color] duration-(--ok-dur-menu) ease-(--ok-ease-out)",
  // The SDK says `none` until the first choice, so a surface that follows the pointer glides
  // as soon as the pointer is on the control.
  "motion-reduce:transition-none data-[activation-direction=none]:not-group-hover/segmented:transition-none",
  "not-data-visible:opacity-0",
  "forced-colors:border forced-colors:border-[Highlight] forced-colors:bg-[Highlight]",
].join(" ");

// The wash under the pointer is one surface that glides from item to item, and under the checked
// one, whose own surface lies over it. The UI SDK places it. It shows only while the pointer is on
// the control, so a choice made with the keys leaves nothing behind. Touch draws none.
const HOVER = [
  "pointer-events-none absolute -z-(--ok-z-raised) rounded-inner",
  "top-(--segmented-control-indicator-top) ltr:start-(--segmented-control-indicator-left) rtl:start-(--segmented-control-indicator-right)",
  "h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width)",
  "bg-(--ok-hover-overlay)",
  "opacity-0 group-hover/segmented:data-visible:opacity-100",
  "transition-[top,inset-inline-start,width,height,opacity] duration-(--ok-dur-menu) ease-(--ok-ease-out) motion-reduce:transition-none",
  "group-data-disabled/segmented:hidden group-data-readonly/segmented:hidden forced-colors:hidden",
].join(" ");

// The surface of the default style is a shared element of the control: the checked item renders
// it, so checking another item unmounts it there and mounts it there, and the shared `layoutId`
// glides it between the two real boxes on a spring, along either axis and in either direction of
// the page. It sits behind the text in the item's own stacking context, and it is there from the
// first render, so a control that starts with a value has nothing to animate in.
const PILL = [
  "pointer-events-none absolute inset-0 -z-(--ok-z-raised) rounded-inner bg-(--ok-segmented-fill)",
  "contrast-more:ring-2 contrast-more:ring-inset contrast-more:ring-foreground",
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
      className={PILL}
      transition={pill.reduced ? { duration: 0 } : SPRING_GLIDE}
    />
  );
}

// An item is a button on the track. The checked one takes the ink the variant names, and the others
// the muted text color until they are pointed at. The wash behind a pointed item is the control's
// gliding one; an item draws its own only where there is none (`ITEM_WASH`). A blocked item (disabled
// or read-only) does not answer to the pointer, and a press on it plays the nudge. Its side padding,
// gap, icon and text are the control bundle of the size, added by the item.
const ITEM = [
  // `ok-text`: the item sets its own line height (the size bundle), which in Arabic would keep the Latin
  // one and put the words a little off a Button's; `ok-text` gives them the Arabic line height.
  "ok-text ok-press ok-nudge relative isolate inline-flex h-(--ok-segmented-item) min-w-(--ok-segmented-item) select-none items-center justify-center",
  "whitespace-nowrap rounded-inner text-muted-foreground outline-transparent",
  "[--ok-press-scale:var(--ok-press-scale-surface)]",
  "transition-[color,background-color,transform] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  "data-checked:text-(--ok-segmented-on) forced-colors:data-checked:text-[HighlightText]",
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

const ITEM_WASH =
  "not-data-checked:not-data-disabled:not-data-readonly:hover:bg-(--ok-hover-overlay)";

const ITEM_SLOT = "[data-slot=segmented-control-item]";

// The keyboard focus of an item: the mark of a control, drawn inside it, since the track scrolls
// when its items are wider than the room it has and an outline outside would be cut by its edge.
const FOCUS = CONTROL_FOCUS_INSET.soft;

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
  const { px, gap, icon: iconSize, text } = controlSize(React.useContext(SizeContext));
  // Where the items draw the surface, the control also draws the gliding wash.
  const washed = React.useContext(PillContext) !== null;
  const iconOnly = Boolean(icon) && (children === undefined || children === null);
  return (
    <SegmentedControlItemPrimitive
      ref={composed}
      data-icon-only={iconOnly ? "" : undefined}
      className={cn(ITEM, px, gap, iconSize, text, !washed && ITEM_WASH, FOCUS, className)}
      {...props}
    >
      {(state) => (
        <>
          {state.checked ? <Checked /> : null}
          {icon ? <SourceIcon source={icon} /> : null}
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
  /** `default` is a fill under the checked item; `solid` is the primary color, for a state that must not be missed. */
  variant?: Variant;
  /** The height of the control, from the control ladder: `xs`, `sm`, `default`, `lg`, `xl` or `2xl`. */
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
  variant = "default",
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
  const id = React.useId();
  const reduced = useReducedMotion() ?? false;
  // The items draw the surface, unless it follows the pointer (which the SDK's indicator does) or
  // the page places the indicator itself.
  const drawn = indicator && !followHover;
  const pill = React.useMemo(() => (drawn ? { id, reduced } : null), [drawn, id, reduced]);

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
    <SizeContext.Provider value={LADDER[size]}>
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
              data-variant={variant}
              data-size={size}
              data-full-width={fullWidth ? "" : undefined}
              data-drag={drag ? "" : undefined}
              className={cn(ROOT, VARIANT[variant], SIZE[size], fullWidth && "w-full", className)}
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
    </SizeContext.Provider>
  );
}

export { Segmented, SegmentedIndicator, SegmentedItem };
export { createSegmentedControlController as createSegmentedController } from "@ui-sdk/react/segmented-control";
export type { SegmentedControlController as SegmentedController } from "@ui-sdk/react/segmented-control";
export type { SegmentedItemProps, SegmentedOption, SegmentedProps };
