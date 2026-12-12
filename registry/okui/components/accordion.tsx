// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Accordion as AccordionPrimitive,
  AccordionHeader as AccordionHeaderPrimitive,
  AccordionItem as AccordionItemPrimitive,
  AccordionPanel as AccordionPanelPrimitive,
  AccordionTrigger as AccordionTriggerPrimitive,
  type AccordionTriggerState,
} from "@ui-sdk/react/accordion";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { cn } from "@/lib/utils";

// The padding is two tokens set on the root, so every trigger and panel agree on it: a size sets
// the base, and the variant decides how much of it reaches the sides. Class names are written out
// in full, since Tailwind finds classes by reading the source.
const SIZE = {
  sm: "text-xs [--ok-ac-pad:0.5rem]",
  default: "text-sm [--ok-ac-pad:0.75rem]",
  lg: "text-base [--ok-ac-pad:1rem]",
} as const;

const VARIANT = {
  // A line between items and no surface: sits in the flow of the page, flush with the text.
  default: "[--ok-ac-x:0px] [--ok-ac-y:var(--ok-ac-pad)]",
  // One edge around the whole set, with a line between items.
  outline:
    "rounded-(--ok-radius-surface) border border-(--ok-edge) [--ok-edge:var(--border-strong,var(--border))] [--ok-ac-x:calc(var(--ok-ac-pad)*1.25)] [--ok-ac-y:var(--ok-ac-pad)]",
  // Each item is a card of its own with a gap between them, and the open one takes a fill.
  cards:
    "gap-2 [--ok-edge:var(--border-strong,var(--border))] [--ok-ac-x:calc(var(--ok-ac-pad)*1.25)] [--ok-ac-y:var(--ok-ac-pad)]",
} as const;

// How the height of a panel travels, and with it every item below it, since they move as it grows.
// `spring` is a soft spring that overshoots by about 4%; `bouncy` is a heavier one that overshoots
// by about 12% and rocks back once. Both are CSS `linear()` curves, so they are plain transitions:
// a panel is unmounted when its transition ends and nothing waits on script. `ease` is the standard
// ease-out over the menu duration, and `none` shows and hides at once. A closing panel always uses
// the quick ease-out, since a spring has nothing to overshoot on the way to zero. Under reduced
// motion there is no travel at all, whatever is chosen.
// The classes are written out whole: Tailwind finds a class only by reading it in the source, so a
// curve joined from a constant would never reach the style sheet.
const MOTION = {
  spring:
    "[--ok-ac-ease:linear(0,0.059,0.195,0.362,0.528,0.675,0.796,0.889,0.954,0.997,1.023,1.035,1.038,1.036,1.031,1.025,1.018,1.013,1.008,1.004,1.002,1,0.999,0.999,0.999,0.999,0.999,0.999,1)] [--ok-ac-dur:600ms]",
  bouncy:
    "[--ok-ac-ease:linear(0,0.048,0.167,0.326,0.497,0.662,0.807,0.925,1.014,1.075,1.11,1.125,1.124,1.112,1.094,1.072,1.051,1.031,1.015,1.002,0.993,0.988,0.985,0.984,0.985,0.987,0.99,0.992,0.995,0.997,0.999,1,1.001,1.002,1.002,1.002,1)] [--ok-ac-dur:900ms]",
  ease: "[--ok-ac-ease:var(--ok-ease-out)] [--ok-ac-dur:var(--ok-dur-menu)]",
  none: "[--ok-ac-ease:linear] [--ok-ac-dur:0ms]",
} as const;

type Variant = keyof typeof VARIANT;
type Size = keyof typeof SIZE;
type Motion = keyof typeof MOTION;

/** One item of the `items` shorthand: the same parts, written as data. */
type AccordionItemData = {
  /** Identifies the item. The accordion's value lists the open items' values. */
  value: string;
  /** The text of the trigger. */
  title: React.ReactNode;
  /** A line under the title, shown before the item opens. */
  description?: React.ReactNode;
  /** An icon before the title. It is decoration: the title is the name. */
  icon?: React.ReactNode;
  /** What the panel holds. */
  content: React.ReactNode;
  disabled?: boolean;
};

type AccordionProps = Omit<
  React.ComponentProps<typeof AccordionPrimitive<string>>,
  "className" | "render"
> & {
  className?: string;
  /** `default` has lines between items, `outline` one edge around all, `cards` a card for each. */
  variant?: Variant;
  /** Text size and padding of the triggers and the panels. */
  size?: Size;
  /** How the height travels: `spring`, `bouncy`, the standard `ease`, or `none`. */
  motion?: Motion;
  /** Items as data, for a list of questions: they are rendered in place of `children`. */
  items?: AccordionItemData[];
};

/**
 * Sections of content, each opened from its heading. By default one is open at a time and it can be
 * closed again (`multiple` lets several stay open, `collapsible={false}` keeps one always open).
 *
 * It follows the WAI-ARIA accordion pattern: every trigger is a button in a heading, Tab moves
 * through them and Enter or Space opens one, a closed panel is out of the tab order, and the value is
 * always an array of the open items' values. The open items can be uncontrolled (`defaultValue`),
 * controlled (`value`) or driven from anywhere with a controller.
 */
function Accordion({
  className,
  variant = "default",
  size = "default",
  motion = "spring",
  items,
  children,
  value,
  defaultValue,
  onValueChange,
  ...props
}: AccordionProps) {
  const emit = useFeedback();
  // The open items before a change, to tell an opening from a closing: a controlled value is read
  // each render, an uncontrolled one is kept here.
  const last = React.useRef<string[]>(value ?? defaultValue ?? []);
  React.useEffect(() => {
    if (value !== undefined) last.current = value;
  }, [value]);

  const handleValueChange: NonNullable<AccordionProps["onValueChange"]> = (next, details) => {
    const before = last.current;
    onValueChange?.(next, details);
    if (details.canceled) return;
    last.current = next;
    // One event per press. A controller or a find in page is not one, and neither is a change the
    // page canceled. A press that closes one item and opens another is an opening.
    const source = feedbackSource(details.source);
    if (!source) return;
    emit(next.length < before.length ? "close" : "open", { source });
  };

  return (
    <AccordionPrimitive
      data-variant={variant}
      data-size={size}
      data-motion={motion}
      className={cn(
        "group/accordion ok-text flex w-full flex-col",
        VARIANT[variant],
        SIZE[size],
        MOTION[motion],
        className,
      )}
      {...(value === undefined ? { defaultValue } : { value })}
      onValueChange={handleValueChange}
      {...props}
    >
      {items
        ? items.map((item) => (
            <AccordionItem key={item.value} value={item.value} disabled={item.disabled}>
              <AccordionHeader>
                <AccordionTrigger icon={item.icon}>
                  <AccordionTitle>{item.title}</AccordionTitle>
                  {item.description ? (
                    <AccordionDescription>{item.description}</AccordionDescription>
                  ) : null}
                </AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>{item.content}</AccordionPanel>
            </AccordionItem>
          ))
        : children}
    </AccordionPrimitive>
  );
}

type AccordionItemProps = Omit<
  React.ComponentProps<typeof AccordionItemPrimitive<string>>,
  "className" | "render"
> & {
  className?: string;
};

const ITEM = [
  "group/accordion-item",
  "group-data-[variant=default]/accordion:border-b group-data-[variant=default]/accordion:border-(--ok-edge) group-data-[variant=default]/accordion:last:border-b-0",
  "group-data-[variant=outline]/accordion:not-last:border-b group-data-[variant=outline]/accordion:border-(--ok-edge) group-data-[variant=outline]/accordion:first:rounded-t-(--ok-radius-surface) group-data-[variant=outline]/accordion:last:rounded-b-(--ok-radius-surface)",
  "group-data-[variant=cards]/accordion:rounded-(--ok-radius-surface) group-data-[variant=cards]/accordion:border group-data-[variant=cards]/accordion:border-(--ok-edge)",
  "transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "group-data-[variant=cards]/accordion:data-open:bg-muted",
].join(" ");

/** One section: a heading with its trigger, and the panel it opens. Give it a unique `value`. */
function AccordionItem({ className, ...props }: AccordionItemProps) {
  return <AccordionItemPrimitive className={cn(ITEM, className)} {...props} />;
}

type AccordionHeaderProps = Omit<
  React.ComponentProps<typeof AccordionHeaderPrimitive>,
  "className" | "render"
> & {
  className?: string;
  /** The heading level, so the accordion fits the outline of the page around it. Default `h3`. */
  as?: "h2" | "h3" | "h4" | "h5" | "h6";
};

/** The heading that holds a trigger. A screen reader's heading navigation reaches each one. */
function AccordionHeader({ className, as = "h3", ...props }: AccordionHeaderProps) {
  return (
    <AccordionHeaderPrimitive
      className={cn("m-0 flex text-[length:inherit] font-[inherit]", className)}
      render={(rendered) =>
        React.createElement(as, rendered as React.HTMLAttributes<HTMLHeadingElement>)
      }
      {...props}
    />
  );
}

type AccordionTriggerProps = Omit<
  React.ComponentProps<typeof AccordionTriggerPrimitive>,
  "className" | "render" | "children"
> & {
  className?: string;
  children?: React.ReactNode | ((state: AccordionTriggerState) => React.ReactNode);
  /** An icon before the text. It is decoration: the text is the name. */
  icon?: React.ReactNode;
  /**
   * The sign of the state. `true` (the default) is a chevron that turns when the item opens, `false`
   * has none, and a node replaces it. A node of your own is not turned: answer the state with
   * `group-data-open/accordion-trigger:`.
   */
  indicator?: boolean | React.ReactNode;
  /** Which side of the text the indicator sits on. `start` and `end` follow the page direction. */
  indicatorPosition?: "start" | "end";
};

const TRIGGER = [
  "group/accordion-trigger ok-text ok-focus-ring flex w-full min-w-0 items-center gap-3 border-0 bg-transparent",
  "px-(--ok-ac-x) py-(--ok-ac-y) text-start font-medium text-foreground outline-transparent",
  "rounded-[inherit] transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "not-data-disabled:cursor-pointer not-data-disabled:hover:text-foreground/80",
  "data-disabled:cursor-not-allowed data-disabled:opacity-50",
  // The one item that must stay open (collapsible={false}) cannot be pressed, but it is not off.
  "aria-disabled:not-data-disabled:cursor-default",
].join(" ");

const CHEVRON =
  "size-4 shrink-0 text-muted-foreground transition-transform duration-(--ok-dur-menu) ease-(--ok-ease-out) group-data-open/accordion-trigger:rotate-180 motion-reduce:transition-none";

/**
 * The button that opens and closes its item. Its text is its name, so it needs none of its own;
 * give an icon-only trigger an `aria-label`. `AccordionTitle` and `AccordionDescription` stack a
 * title with a line under it.
 */
function AccordionTrigger({
  className,
  children,
  icon,
  indicator = true,
  indicatorPosition = "end",
  ...props
}: AccordionTriggerProps) {
  return (
    <AccordionTriggerPrimitive className={cn(TRIGGER, className)} {...props}>
      {(state: AccordionTriggerState) => {
        const sign =
          indicator === false ||
          indicator === null ||
          indicator === undefined ? null : indicator === true ? (
            <Icon icon={ChevronDownIcon} data-slot="accordion-indicator" className={CHEVRON} />
          ) : (
            <span data-slot="accordion-indicator" className="flex shrink-0 items-center">
              {indicator}
            </span>
          );
        const lead = icon ? (
          <span
            data-slot="accordion-icon"
            aria-hidden="true"
            className="flex shrink-0 items-center text-muted-foreground [&_svg]:size-4"
          >
            {icon}
          </span>
        ) : null;
        const content = (
          <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
            {typeof children === "function" ? children(state) : children}
          </span>
        );
        return indicatorPosition === "start" ? (
          <>
            {sign}
            {lead}
            {content}
          </>
        ) : (
          <>
            {lead}
            {content}
            {sign}
          </>
        );
      }}
    </AccordionTriggerPrimitive>
  );
}

/** The title inside a trigger. */
function AccordionTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="accordion-title"
      className={cn("font-medium text-foreground", className)}
      {...props}
    />
  );
}

/** A line under the title, for a summary that is there before the item opens. */
function AccordionDescription({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="accordion-description"
      className={cn("text-xs font-normal text-muted-foreground", className)}
      {...props}
    />
  );
}

type AccordionPanelProps = Omit<
  React.ComponentProps<typeof AccordionPanelPrimitive>,
  "className" | "render" | "children"
> & {
  /** Styles the content inside the panel, which is what carries the padding. */
  className?: string;
  children?: React.ReactNode;
};

// The panel animates its height from the measured --accordion-panel-height, so it cannot carry
// padding of its own: that sits on the content inside. It stays mounted until the close finishes.
const PANEL =
  "ok-text h-(--accordion-panel-height) overflow-hidden transition-[height] duration-(--ok-ac-dur) ease-(--ok-ac-ease) data-ending-style:h-0 data-ending-style:duration-(--ok-dur-menu) data-ending-style:ease-(--ok-ease-out) data-starting-style:h-0 motion-reduce:transition-none";

/**
 * What a trigger shows and hides. Closed, it leaves the page (and the tab order) after its height
 * has animated to zero; `keepMounted` keeps it in the page, hidden, so a field keeps what was typed
 * in it, and `hiddenUntilFound` lets the browser's find in page match its text and open it.
 */
function AccordionPanel({ className, children, ...props }: AccordionPanelProps) {
  return (
    <AccordionPanelPrimitive className={PANEL} {...props}>
      <div
        data-slot="accordion-content"
        className={cn("px-(--ok-ac-x) pb-(--ok-ac-y) text-muted-foreground", className)}
      >
        {children}
      </div>
    </AccordionPanelPrimitive>
  );
}

export {
  Accordion,
  AccordionDescription,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTitle,
  AccordionTrigger,
};
export { createAccordionController } from "@ui-sdk/react/accordion";
export type { AccordionController, AccordionValueChangeReason } from "@ui-sdk/react/accordion";
export type {
  AccordionHeaderProps,
  AccordionItemData,
  AccordionItemProps,
  AccordionPanelProps,
  AccordionProps,
  AccordionTriggerProps,
};
