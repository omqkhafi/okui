// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  createPopoverController,
  Popover as PopoverPrimitive,
  PopoverArrow as PopoverArrowPrimitive,
  PopoverClose as PopoverClosePrimitive,
  PopoverContent as PopoverContentPrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  PopoverShortcut as PopoverShortcutPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverTrigger as PopoverTriggerPrimitive,
  type PopoverContentState,
} from "@ui-sdk/react/popover";
import {
  createHoverCardController,
  HoverCard as HoverCardPrimitive,
  HoverCardArrow as HoverCardArrowPrimitive,
  HoverCardContent as HoverCardContentPrimitive,
  HoverCardTrigger as HoverCardTriggerPrimitive,
} from "@ui-sdk/react/hover-card";
import * as React from "react";

import { buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { useOpenFeedback } from "@/lib/okui/feedback";
import { CloseIcon } from "@/lib/okui/icons/close";
import { LIT_EDGE, POPUP_EDGE } from "@/lib/okui/look-maps";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// PopoverAnchor lets an element other than the trigger be what the content lines up with. The
// Popover holds the element, and the content reads it unless it was given an `anchor` of its own.
type AnchorContextValue = {
  anchor: HTMLElement | null;
  setAnchor: (node: HTMLElement | null) => void;
};

const AnchorContext = React.createContext<AnchorContextValue | null>(null);

// A Popover opens by a press (`trigger="press"`, the default) or, as a Hover Card, previews a link
// while the pointer rests on it or keyboard focus stays on it (`trigger="hover"`). The two are
// different UI SDK parts, so the Popover tells its trigger, content and arrow which to render.
type Mode = "press" | "hover";

const ModeContext = React.createContext<Mode>("press");

// Warns, in development, when a part a preview does not have is used in one. It runs in an effect:
// the warning reads the page language, which a server render has no access to.
function useHoverPreviewWarning(active: boolean) {
  React.useEffect(() => {
    if (active) warnOnce("popoverHoverPreview");
  }, [active]);
}

/** The look and the depth one popup takes for itself, over the look around it. */
type OwnLookProps = {
  /**
   * The look this popover draws: `outline`, `soft` or `bare`. Left out, it is the look of the nearest
   * `FieldLookProvider`, then the project's default. It sets this one only: what is inside keeps
   * the look it has.
   */
  look?: FieldVariant;
  /** Whether this popover has depth: the lit edge. Left out, only the `soft` look has it. */
  depth?: boolean;
};

// What the root says about its own look, read by the panel it opens (a portal keeps React context).
const OwnLookContext = React.createContext<OwnLookProps>({});

type PressProps = React.ComponentProps<typeof PopoverPrimitive> &
  OwnLookProps & { trigger?: "press" };
type HoverProps = React.ComponentProps<typeof HoverCardPrimitive> &
  OwnLookProps & { trigger: "hover" };
type PopoverProps = PressProps | HoverProps;

/**
 * Rich content in a panel beside its trigger, opened by a press, by a keyboard shortcut or, with
 * `openOnHover`, by resting the pointer. Closed by Escape, a press outside, focus leaving or a
 * Close part. `modal` makes the page inert (`true`), only traps Tab (`"trap-focus"`) or leaves the
 * page alone (`false`, the default). `presentation="auto"` turns it into a sheet on a small touch
 * screen, and `"sheet"` always does.
 *
 * `trigger="hover"` makes it a Hover Card: a preview of a link, shown when the pointer rests on the
 * link or keyboard focus stays on it, while the link still works as a link. It is not a dialog, so
 * it has no Close part, shortcut, modal, sheet or focus handling of its own.
 */
function Popover({ trigger = "press", look, depth, ...props }: PopoverProps) {
  // A popover a person opens or closes reports it to the feedback seam. A hover card does not:
  // resting the pointer on a link is not something to answer with a sound.
  const onOpenChange = useOpenFeedback(
    (props as React.ComponentProps<typeof PopoverPrimitive>).onOpenChange as never,
  );
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
  const value = React.useMemo(() => ({ anchor, setAnchor }), [anchor]);
  const own = React.useMemo(() => ({ look, depth }), [look, depth]);
  return (
    <AnchorContext.Provider value={value}>
      <OwnLookContext.Provider value={own}>
        <ModeContext.Provider value={trigger}>
          {trigger === "hover" ? (
            <HoverCardPrimitive {...(props as React.ComponentProps<typeof HoverCardPrimitive>)} />
          ) : (
            <PopoverPrimitive
              {...(props as React.ComponentProps<typeof PopoverPrimitive>)}
              onOpenChange={onOpenChange as never}
            />
          )}
        </ModeContext.Provider>
      </OwnLookContext.Provider>
    </AnchorContext.Provider>
  );
}

type PressTriggerProps = React.ComponentProps<typeof PopoverTriggerPrimitive>;
type HoverTriggerProps = React.ComponentProps<typeof HoverCardTriggerPrimitive>;
type PopoverTriggerProps =
  | (PressTriggerProps & { trigger?: "press" })
  | (HoverTriggerProps & { trigger: "hover" });

// A hover trigger is a link with no look of its own. A render element, such as a Button, brings its own.
const LINK = "rounded-sm font-medium text-primary underline-offset-4 ok-focus-ring hover:underline";

/**
 * The button that opens the popover. `render` takes the element to use, usually a Button. With
 * `trigger="hover"` on the Popover it is a link, so give it an `href`: pressing it follows the link.
 * A trigger outside the Popover, connected by `controller`, says which kind it is with `trigger`.
 */
function PopoverTrigger({ trigger, ...props }: PopoverTriggerProps) {
  const mode = React.useContext(ModeContext);
  if ((trigger ?? mode) === "hover") {
    const { className, render, ...rest } = props as HoverTriggerProps;
    return (
      <HoverCardTriggerPrimitive
        {...rest}
        render={render}
        className={render || typeof className === "function" ? className : cn(LINK, className)}
      />
    );
  }
  return <PopoverTriggerPrimitive {...(props as PressTriggerProps)} />;
}

/**
 * An element the popover lines up with in place of its trigger, such as a field a small button
 * beside it opens a panel for. The element it renders must have a box of its own.
 */
function PopoverAnchor({ ref, ...props }: React.ComponentProps<"div">) {
  const context = React.useContext(AnchorContext);
  const composed = useComposedRefs<HTMLDivElement>(context?.setAnchor, ref);
  return <div data-slot="popover-anchor" ref={composed} {...props} />;
}

// The panel: a raised surface with the edge of a card, as wide as a small form. A sheet fills the
// width and loses its lower corners and its shadow, and gets a handle to swipe by. The enter and
// exit are Foundation's `ok-popup`, so reduced motion keeps only a fade. `flex` is set only while the
// panel is shown: a `display` of its own would replace the browser's `display: none` for a closed one.
const POPUP = [
  "group/popup ok-popup ok-text pointer-events-auto m-0 w-72 max-w-[calc(100vw-1rem)] max-h-(--available-height) flex-col gap-3 [&:is(:popover-open,:not([popover],[hidden]))]:flex rounded-(--ok-radius-surface) border border-(--ok-edge) bg-popover p-4 text-sm whitespace-normal text-popover-foreground shadow-md [--ok-edge:var(--border-strong,var(--border))]",
  "data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[max(1rem,env(safe-area-inset-bottom))] data-[presentation=sheet]:shadow-none",
  "data-[presentation=sheet]:before:mx-auto data-[presentation=sheet]:before:-mb-1 data-[presentation=sheet]:before:block data-[presentation=sheet]:before:h-1 data-[presentation=sheet]:before:w-10 data-[presentation=sheet]:before:shrink-0 data-[presentation=sheet]:before:rounded-full data-[presentation=sheet]:before:bg-(--ok-edge)",
].join(" ");

// A panel with an arrow cannot clip, or the arrow's tip would be cut: scrolling goes on an inner
// element there. Without one the panel scrolls itself when it does not fit.
const CLIP = "overflow-auto";
const NO_CLIP = "overflow-visible data-[presentation=sheet]:overflow-auto";

// What a children function is given: whether it is open and the payload of the trigger that opened
// it, in both kinds. A press popover adds `modal` and `presentation`.
type ContentState<Payload> = Pick<PopoverContentState<Payload>, "open" | "payload"> &
  Partial<Pick<PopoverContentState<Payload>, "modal" | "presentation">>;

type PopoverContentProps<Payload = unknown> = Omit<
  React.ComponentProps<typeof PopoverContentPrimitive<Payload>>,
  "className" | "children"
> & {
  className?: string;
  /** What is in the panel. A function receives its state, whose `payload` is the one of the trigger that opened it. */
  children?: React.ReactNode | ((state: ContentState<Payload>) => React.ReactNode);
  /** A pointer toward the trigger, on the side the panel landed on. Off by default. */
  arrow?: boolean;
  /** A close button in the corner of the panel, named from the page's language. Off by default. */
  showClose?: boolean;
};

/**
 * The panel. `side` is `bottom` by default and takes `inline-start` and `inline-end`, which follow
 * the page direction; `align` `start` and `end` do too. It flips to the other side, or shifts along
 * it, when there is no room. Give it a `PopoverTitle` and a `PopoverDescription`, or an
 * `aria-label`, so the dialog has a name.
 */
function PopoverContent<Payload = unknown>({
  className,
  children,
  arrow = false,
  showClose = false,
  side = "bottom",
  align = "center",
  // The arrow's tip reaches about 7px past the edge, so it needs a wider gap than the bare panel.
  sideOffset = arrow ? 12 : 8,
  collisionPadding = 8,
  arrowPadding = 12,
  anchor,
  ...props
}: PopoverContentProps<Payload>) {
  const context = React.useContext(AnchorContext);
  const mode = React.useContext(ModeContext);
  const messages = useMessages();
  const hover = mode === "hover";
  useHoverPreviewWarning(hover && showClose);

  const extras = (
    <>
      {showClose && !hover ? (
        <PopoverClosePrimitive
          aria-label={messages.popoverClose}
          data-slot="popover-close-button"
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "absolute end-2 top-2",
          )}
        >
          <Icon icon={CloseIcon} />
        </PopoverClosePrimitive>
      ) : null}
      {arrow ? <PopoverArrow /> : null}
    </>
  );

  const own = React.useContext(OwnLookContext);
  const { variant, depth } = useFieldLook({ variant: own.look, depth: own.depth });
  const classes = cn(
    POPUP,
    POPUP_EDGE[variant],
    depth && LIT_EDGE[variant],
    arrow ? NO_CLIP : CLIP,
    // The title leaves room for the close button, which sits over the corner.
    showClose && !hover && "[--ok-popover-title-end:1.75rem]",
    className,
  );
  const shared = {
    side,
    align,
    sideOffset,
    collisionPadding,
    arrowPadding,
    anchor: anchor ?? context?.anchor ?? undefined,
    className: classes,
  };
  const wrap = (state?: ContentState<Payload>) => (
    <>
      {typeof children === "function" ? children(state as ContentState<Payload>) : children}
      {extras}
    </>
  );

  if (hover) {
    // A preview has no focus to place and no inline form: those belong to the press popover.
    const { initialFocus: _focus, finalFocus: _final, inline: _inline, ...rest } = props;
    return (
      <HoverCardContentPrimitive<Payload>
        {...(rest as React.ComponentProps<typeof HoverCardContentPrimitive<Payload>>)}
        {...shared}
      >
        {typeof children === "function" ? (state: ContentState<Payload>) => wrap(state) : wrap()}
      </HoverCardContentPrimitive>
    );
  }

  return (
    <PopoverContentPrimitive<Payload> {...props} {...shared}>
      {typeof children === "function"
        ? (state: PopoverContentState<Payload>) => wrap(state)
        : wrap()}
    </PopoverContentPrimitive>
  );
}

// The arrow is a square turned 45 degrees, the color of the panel, with the panel's edge on the two
// sides that show. UI SDK puts --arrow-offset on the content: how far along the edge the trigger's
// center is. The arrow's own direction is pinned to ltr, so its logical offsets are the edge
// offsets whatever the page direction is. The square is 0.625rem and the panel's edge 1px, so the
// start is half the square and the edge before the measured offset. A sheet has no trigger to point
// at, so it has no arrow.
const ARROW = [
  "pointer-events-none absolute size-2.5 rotate-45 rounded-[1px] border-(--ok-edge) bg-popover [--arrow-from:calc(var(--arrow-offset)-0.3125rem-1px)] [direction:ltr]",
  "group-data-[presentation=sheet]/popup:hidden",
  "data-[side=top]:-bottom-1.5 data-[side=top]:start-(--arrow-from) data-[side=top]:border-e data-[side=top]:border-b",
  "data-[side=bottom]:-top-1.5 data-[side=bottom]:start-(--arrow-from) data-[side=bottom]:border-s data-[side=bottom]:border-t",
  "data-[side=left]:-end-1.5 data-[side=left]:top-(--arrow-from) data-[side=left]:border-e data-[side=left]:border-t",
  "data-[side=right]:-start-1.5 data-[side=right]:top-(--arrow-from) data-[side=right]:border-s data-[side=right]:border-b",
].join(" ");

/**
 * The arrow, for a panel that lays it out itself. `arrow` on `PopoverContent` adds this one, so use
 * it only to move the arrow or restyle it.
 */
function PopoverArrow({ className, ...props }: React.ComponentProps<typeof PopoverArrowPrimitive>) {
  const Arrow =
    React.useContext(ModeContext) === "hover" ? HoverCardArrowPrimitive : PopoverArrowPrimitive;
  return <Arrow {...props} className={cn(ARROW, className)} />;
}

/** The popover's name: a level 2 heading, the one the dialog is named by. */
function PopoverTitle({ className, ...props }: React.ComponentProps<typeof PopoverTitlePrimitive>) {
  const classes = cn(
    "m-0 text-base leading-snug font-semibold pe-(--ok-popover-title-end,0)",
    className,
  );
  // A preview is not a dialog, so there is nothing for a title to name: it is a plain heading.
  if (React.useContext(ModeContext) === "hover") {
    return (
      <h2
        {...(props as React.ComponentProps<"h2">)}
        data-slot="popover-title"
        className={classes}
      />
    );
  }
  return <PopoverTitlePrimitive {...props} className={classes} />;
}

/** What the popover is for, in a sentence or two. It describes the dialog to a screen reader. */
function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<typeof PopoverDescriptionPrimitive>) {
  const classes = cn("m-0 text-sm text-muted-foreground", className);
  if (React.useContext(ModeContext) === "hover") {
    return (
      <p
        {...(props as React.ComponentProps<"p">)}
        data-slot="popover-description"
        className={classes}
      />
    );
  }
  return <PopoverDescriptionPrimitive {...props} className={classes} />;
}

/** The title and the description together, a little closer than the other children of the panel. */
function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="popover-header" className={cn("flex flex-col gap-1", className)} {...props} />
  );
}

/** A row for the buttons that end the task, at the end of the line. */
function PopoverFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-footer"
      className={cn("flex flex-wrap items-center justify-end gap-2", className)}
      {...props}
    />
  );
}

/**
 * A button that closes the popover. It is unstyled; `render` takes the element to use, usually a
 * Button: `<PopoverClose render={<Button variant="secondary" />}>Cancel</PopoverClose>`.
 */
function PopoverClose(props: React.ComponentProps<typeof PopoverClosePrimitive>) {
  const hover = React.useContext(ModeContext) === "hover";
  useHoverPreviewWarning(hover);
  if (hover) return null;
  return <PopoverClosePrimitive {...props} />;
}

/**
 * The keys of the trigger's `shortcut`, such as `⌘I` or `Ctrl+I`, inside the trigger. Keys read left
 * to right and use Western digits in every language, so it keeps its own direction. It is hidden
 * from assistive technology: the trigger carries `aria-keyshortcuts` instead.
 */
function PopoverShortcut({
  className,
  ...props
}: React.ComponentProps<typeof PopoverShortcutPrimitive>) {
  const hover = React.useContext(ModeContext) === "hover";
  useHoverPreviewWarning(hover);
  if (hover) return null;
  return (
    <PopoverShortcutPrimitive
      dir="ltr"
      {...props}
      className={cn(
        "ms-2 inline-block whitespace-nowrap text-xs tabular-nums opacity-70 [unicode-bidi:isolate]",
        className,
      )}
    />
  );
}

export {
  createHoverCardController,
  createPopoverController,
  Popover,
  PopoverAnchor,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverShortcut,
  PopoverTitle,
  PopoverTrigger,
};
export type { PopoverContentProps, PopoverProps, PopoverTriggerProps };
