// SPDX-License-Identifier: Apache-2.0
"use client";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import {
  Collapsible as CollapsiblePrimitive,
  CollapsiblePanel as CollapsiblePanelPrimitive,
  CollapsibleTrigger as CollapsibleTriggerPrimitive,
  createCollapsibleController,
  type CollapsibleController,
  type CollapsibleTriggerState,
} from "@ui-sdk/react/collapsible";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { cn } from "@/lib/utils";

// The padding is two tokens set on the root, so the trigger and the panel agree on it: a size sets
// the base, and the variant decides how much of it reaches the sides. Class names are written out
// in full, since Tailwind finds classes by reading the source.
const SIZE = {
  sm: "text-xs [--ok-co-pad:0.5rem]",
  default: "text-sm [--ok-co-pad:0.75rem]",
  lg: "text-base [--ok-co-pad:1rem]",
} as const;

const VARIANT = {
  // No surface: a trigger and a panel in the flow of the page, flush with the text around them.
  default: "[--ok-co-x:0px] [--ok-co-y:calc(var(--ok-co-pad)*0.75)]",
  // A 1 px edge around both, like a Card without its fill.
  outline:
    "rounded-(--ok-radius-surface) border border-(--ok-edge) [--ok-edge:var(--border-strong,var(--border))] [--ok-co-x:calc(var(--ok-co-pad)*1.25)] [--ok-co-y:var(--ok-co-pad)]",
  // A filled surface with no edge, for a panel that sits on a page of its own color.
  soft: "rounded-(--ok-radius-surface) bg-muted [--ok-co-x:calc(var(--ok-co-pad)*1.25)] [--ok-co-y:var(--ok-co-pad)]",
} as const;

// How the height travels. `spring` is a soft spring written as a CSS `linear()` curve, with a small
// overshoot (about 4%) that settles in half a second: it is a transition like any other, so the
// panel is unmounted when it ends and a closing panel never waits on script. `ease` is the
// standard ease-out over the menu duration, and `none` shows and hides at once. A closing panel
// always uses the quick ease-out, since a spring has nothing to overshoot on the way to zero.
// Under reduced motion there is no travel at all, whatever is chosen.
// The classes are written out whole: Tailwind finds a class only by reading it in the source, so a
// curve joined from a constant would never reach the style sheet.
const MOTION = {
  spring:
    "[--ok-co-ease:linear(0,0.059,0.195,0.362,0.528,0.675,0.796,0.889,0.954,0.997,1.023,1.035,1.038,1.036,1.031,1.025,1.018,1.013,1.008,1.004,1.002,1,0.999,0.999,0.999,0.999,0.999,0.999,1)] [--ok-co-dur:600ms]",
  ease: "[--ok-co-ease:var(--ok-ease-out)] [--ok-co-dur:var(--ok-dur-menu)]",
  none: "[--ok-co-ease:linear] [--ok-co-dur:0ms]",
} as const;

type Variant = keyof typeof VARIANT;
type Size = keyof typeof SIZE;
type Motion = keyof typeof MOTION;

type CollapsibleContextValue = {
  open: boolean;
  disabled: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
};

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(null);

/**
 * The state of the collapsible around it, and how to change it, for a part that lives inside it: a
 * trigger whose text follows `open`, or a button in the panel that closes it. It works whether the
 * collapsible is controlled, uncontrolled or driven by a controller.
 */
function useCollapsible(): CollapsibleContextValue {
  const context = React.useContext(CollapsibleContext);
  if (!context) throw new Error("useCollapsible must be used inside a Collapsible.");
  return context;
}

type CollapsibleProps = Omit<
  React.ComponentProps<typeof CollapsiblePrimitive>,
  "className" | "render"
> & {
  className?: string;
  /** `default` has no surface, `outline` an edge, `soft` a fill. */
  variant?: Variant;
  /** Text size and padding of the trigger and the panel. */
  size?: Size;
  /** How the height travels: a soft `spring` (the default), the standard `ease`, or `none`. */
  motion?: Motion;
};

/**
 * A panel of content that one button shows and hides. Put a `CollapsibleTrigger` and a
 * `CollapsiblePanel` inside; anything else around them, such as a heading or a summary that always
 * shows, stays visible. For a set of panels where one opens at a time, use an accordion.
 *
 * It is a disclosure: the trigger says whether the panel is open with `aria-expanded`. Press and
 * Enter or Space open and close it, a closed panel is out of the tab order, and the open state can
 * be uncontrolled (`defaultOpen`), controlled (`open`) or driven from anywhere with a controller.
 */
function Collapsible({
  className,
  variant = "default",
  size = "default",
  motion = "spring",
  controller,
  children,
  onOpenChange,
  ...props
}: CollapsibleProps) {
  const emit = useFeedback();
  // One controller for the part hook to call. A controller of the page's own is used when there is one.
  const [own] = React.useState(createCollapsibleController);
  const active: CollapsibleController = controller ?? own;

  const handleOpenChange: NonNullable<CollapsibleProps["onOpenChange"]> = (open, details) => {
    onOpenChange?.(open, details);
    // One event per press. A controller or a find in page is not one, and neither is a change the
    // page canceled.
    const source = feedbackSource(details.source);
    if (!source || details.canceled) return;
    emit(open ? "open" : "close", { source });
  };

  return (
    <CollapsiblePrimitive
      data-variant={variant}
      data-size={size}
      data-motion={motion}
      className={cn(
        "group/collapsible ok-text",
        VARIANT[variant],
        SIZE[size],
        MOTION[motion],
        className,
      )}
      controller={active}
      onOpenChange={handleOpenChange}
      {...props}
    >
      {(state) => (
        <CollapsibleContext.Provider value={provide(state, active)}>
          {typeof children === "function" ? children(state) : children}
        </CollapsibleContext.Provider>
      )}
    </CollapsiblePrimitive>
  );
}

function provide(
  state: { open: boolean; disabled: boolean },
  controller: CollapsibleController,
): CollapsibleContextValue {
  return {
    open: state.open,
    disabled: state.disabled,
    setOpen: (open) => void controller.setOpen(open),
    toggle: () => void controller.toggle(),
  };
}

type CollapsibleTriggerProps = Omit<
  React.ComponentProps<typeof CollapsibleTriggerPrimitive>,
  "className" | "children"
> & {
  className?: string;
  children?: React.ReactNode | ((state: CollapsibleTriggerState) => React.ReactNode);
  /**
   * The sign of the state. `true` (the default) is a chevron that turns when the panel opens, `false`
   * has none (place a `CollapsibleIndicator` yourself, or none at all), and a node replaces it. A
   * node of your own is not turned: answer the state with `group-data-open/collapsible-trigger:`.
   */
  indicator?: boolean | React.ReactNode;
  /** Which side of the text the indicator sits on. `start` and `end` follow the page direction. */
  indicatorPosition?: "start" | "end";
};

const TRIGGER = [
  "group/collapsible-trigger ok-text ok-focus-ring flex w-full min-w-0 items-center gap-3 border-0 bg-transparent",
  "px-(--ok-co-x) py-(--ok-co-y) text-start font-medium text-foreground outline-transparent",
  "rounded-[inherit] transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "not-data-disabled:cursor-pointer not-data-disabled:hover:text-foreground/80",
  "group-data-open/collapsible:rounded-b-none",
  "data-disabled:cursor-not-allowed data-disabled:opacity-50",
].join(" ");

/**
 * The chevron of a trigger. A trigger shows one by itself; place your own inside a trigger that has
 * `indicator={false}` to put it where you like, such as in a button of its own. It turns half a turn
 * with the state of the collapsible around it.
 */
function CollapsibleIndicator({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Icon>, "icon">) {
  return (
    <Icon
      icon={ArrowDown01Icon}
      data-slot="collapsible-indicator"
      className={cn(
        "size-4 shrink-0 text-muted-foreground transition-transform duration-(--ok-dur-menu) ease-(--ok-ease-out) group-data-open/collapsible:rotate-180 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The button that opens and closes the panel. Its text is its name, so it needs none of its own;
 * give an icon-only trigger an `aria-label`. Use `CollapsibleTitle` and `CollapsibleDescription`
 * for a title with a line under it. `render` makes it another button, such as a `Button`: the
 * trigger's own layout is then left to that element.
 */
function CollapsibleTrigger({
  className,
  children,
  indicator = true,
  indicatorPosition = "end",
  render,
  ...props
}: CollapsibleTriggerProps) {
  return (
    <CollapsibleTriggerPrimitive
      className={render ? className : cn(TRIGGER, className)}
      render={render}
      {...props}
    >
      {(state: CollapsibleTriggerState) => {
        const body = typeof children === "function" ? children(state) : children;
        const sign =
          indicator === false ||
          indicator === null ||
          indicator === undefined ? null : indicator === true ? (
            <CollapsibleIndicator />
          ) : (
            <span data-slot="collapsible-indicator" className="flex shrink-0 items-center">
              {indicator}
            </span>
          );
        // Under `render` the element lays its own children out, so they are not wrapped.
        const content = render ? (
          body
        ) : (
          <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">{body}</span>
        );
        return indicatorPosition === "start" ? (
          <>
            {sign}
            {content}
          </>
        ) : (
          <>
            {content}
            {sign}
          </>
        );
      }}
    </CollapsibleTriggerPrimitive>
  );
}

/** The title inside a trigger. */
function CollapsibleTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="collapsible-title"
      className={cn("font-medium text-foreground", className)}
      {...props}
    />
  );
}

/** A line under the title, for a summary that is there before the panel opens. */
function CollapsibleDescription({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="collapsible-description"
      className={cn("text-xs font-normal text-muted-foreground", className)}
      {...props}
    />
  );
}

type CollapsiblePanelProps = Omit<
  React.ComponentProps<typeof CollapsiblePanelPrimitive>,
  "className" | "render" | "children"
> & {
  /** Styles the content inside the panel, which is what carries the padding. */
  className?: string;
  children?: React.ReactNode;
};

// The panel animates its height from the measured --collapsible-panel-height, so it cannot carry
// padding of its own: that sits on the content inside. It stays mounted until the close finishes.
const PANEL =
  "ok-text h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-(--ok-co-dur) ease-(--ok-co-ease) data-ending-style:h-0 data-ending-style:duration-(--ok-dur-menu) data-ending-style:ease-(--ok-ease-out) data-starting-style:h-0 motion-reduce:transition-none";

/**
 * What the trigger shows and hides. Closed, it leaves the page (and the tab order) after its
 * height has animated to zero; `keepMounted` keeps it in the page, hidden, so a field keeps what
 * was typed in it, and `hiddenUntilFound` lets the browser's find in page match its text and open it.
 */
function CollapsiblePanel({ className, children, ...props }: CollapsiblePanelProps) {
  return (
    <CollapsiblePanelPrimitive className={PANEL} {...props}>
      <div
        data-slot="collapsible-content"
        className={cn("px-(--ok-co-x) pb-(--ok-co-y) text-muted-foreground", className)}
      >
        {children}
      </div>
    </CollapsiblePanelPrimitive>
  );
}

export {
  Collapsible,
  CollapsibleDescription,
  CollapsibleIndicator,
  CollapsiblePanel,
  CollapsibleTitle,
  CollapsibleTrigger,
  useCollapsible,
};
export { createCollapsibleController } from "@ui-sdk/react/collapsible";
export type {
  CollapsibleController,
  CollapsibleOpenChangeReason,
  CollapsibleState,
} from "@ui-sdk/react/collapsible";
export type {
  CollapsibleContextValue,
  CollapsibleProps,
  CollapsiblePanelProps,
  CollapsibleTriggerProps,
};
