// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  createDrawerController,
  Drawer as DrawerPrimitive,
  DrawerBackdrop as DrawerBackdropPrimitive,
  DrawerClose as DrawerClosePrimitive,
  DrawerContent as DrawerContentPrimitive,
  DrawerDescription as DrawerDescriptionPrimitive,
  DrawerHandle as DrawerHandlePrimitive,
  DrawerOutlet as DrawerOutletPrimitive,
  DrawerShortcut as DrawerShortcutPrimitive,
  DrawerTitle as DrawerTitlePrimitive,
  DrawerTrigger as DrawerTriggerPrimitive,
  type DrawerContentState,
  type DrawerSide,
  type SnapPoint,
} from "@ui-sdk/react/drawer";
import * as React from "react";

import { buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { useOpenFeedback } from "@/lib/okui/feedback";
import { CloseIcon } from "@/lib/okui/icons/close";
import { cn } from "@/lib/utils";

type DrawerProps = React.ComponentProps<typeof DrawerPrimitive>;

/**
 * A sheet that slides in from an edge of the screen: `side` is `bottom` by default and takes `top`,
 * `left`, `right` and the logical `start` and `end`, which follow the page direction. It is
 * dragged toward its edge to close, rests on `snapPoints` when it has them, and is closed by
 * Escape, a press outside, a Close part or the controller. `modal` makes the page inert (`true`,
 * the default), only traps Tab (`"trap-focus"`) or leaves the page alone (`false`); `modalAbove`
 * leaves the page usable while the drawer rests at a small snap point.
 */
function Drawer({ pendingAnnouncement, onOpenChange, ...props }: DrawerProps) {
  const messages = useMessages();
  // A drawer a person opens or closes reports it to the feedback seam, for sound and haptics.
  const handleOpenChange = useOpenFeedback(onOpenChange as never);
  return (
    <DrawerPrimitive
      pendingAnnouncement={pendingAnnouncement ?? messages.drawerPending}
      onOpenChange={handleOpenChange as never}
      {...props}
    />
  );
}

type DrawerTriggerProps = React.ComponentProps<typeof DrawerTriggerPrimitive>;

/** The button that opens the drawer. `render` takes the element to use, usually a Button. */
function DrawerTrigger(props: DrawerTriggerProps) {
  return <DrawerTriggerPrimitive {...props} />;
}

// The dim behind the drawer: the drawer sets its opacity, so it only has a color. It is the same
// black at half strength as a Dialog's, in both themes. `data-interactive` is set while the
// page behind is usable (`modalAbove`), and the backdrop then lets presses through. UA styles of a
// `popover` element (a box of its own size, a border, a margin) are taken off.
const BACKDROP =
  "fixed inset-0 z-(--ok-z-overlay) m-0 size-auto border-0 bg-black/50 p-0 data-interactive:pointer-events-none";

/**
 * The dim behind the drawer. `DrawerContent` adds it; use this one only to place it yourself, with
 * `backdrop={false}` on the content.
 */
function DrawerBackdrop({
  className,
  ...props
}: React.ComponentProps<typeof DrawerBackdropPrimitive>) {
  return (
    <DrawerBackdropPrimitive
      {...props}
      className={cn(BACKDROP, typeof className === "string" ? className : undefined)}
    />
  );
}

type DrawerSize = "sm" | "default" | "lg" | "xl" | "full";
type DrawerHandleStyle = "grip" | "button" | false;

// The sheet. It is the modal level of the layer rules: the modal surface (`--ok-surface-modal`) under
// exactly `shadow-xl`, with the hairline of a modal (`--ok-edge-overlay`, clear in light, a faint line
// of the text color in dark) on the side that faces the page, and the edge `ok-edge-contrast` gives
// back under more contrast and in forced colors. Nothing inside it casts a shadow. It sits on the
// overlay layer, below a popover or a tooltip opened from it. `data-side` is the physical edge it
// comes from, whatever `start` and `end` resolved to, so the edge on the page's side is chosen with
// `ltr:` and `rtl:`. The drawer places the sheet and moves it with `translate`; it only has a size, a
// surface and corners here. The text is `ok-text` so Arabic gets its line height, and the sheet is a
// column so the body can scroll between a header and a footer that stay. A part set into the sheet
// rounds by what is left of its corner (`rounded-inner`), from the two numbers set here.
//
// Component tokens (rule 13), set on the sheet and read by its parts:
//   --ok-drawer-pad    the padding of the sheet at the sides and at its edge.
//   --ok-drawer-gap    the space between the parts stacked in the sheet.
//   --ok-drawer-title-end  the room the title leaves at its end for the close button. Set only while
//                      the close button is there; the title reads it with 0 as its fallback.
const SHEET = [
  "group/drawer ok-text ok-edge-contrast relative z-(--ok-z-overlay) flex flex-col gap-(--ok-drawer-gap) py-(--ok-drawer-pad) bg-(--ok-surface-modal) text-sm text-popover-foreground shadow-xl outline-none border-(--ok-edge-overlay)",
  "[--ok-drawer-pad:var(--ok-space-inset-lg)] [--ok-drawer-gap:var(--ok-space-stack-lg)] [--ok-radius-outer:var(--ok-radius-surface-lg)] [--ok-inset:var(--ok-drawer-pad)]",
  "data-[side=bottom]:max-h-[calc(100dvh-var(--ok-space-inset-md)*2)] data-[side=top]:max-h-[calc(100dvh-var(--ok-space-inset-md)*2)] data-[side=bottom]:mx-auto data-[side=top]:mx-auto data-[side=bottom]:w-full data-[side=top]:w-full",
  "data-[side=bottom]:rounded-t-(--ok-radius-surface-lg) data-[side=top]:rounded-b-(--ok-radius-surface-lg)",
  "data-[side=bottom]:border-t data-[side=top]:border-b",
  "data-[side=bottom]:pb-[max(var(--ok-drawer-pad),env(safe-area-inset-bottom))] data-[side=top]:pt-[max(var(--ok-drawer-pad),env(safe-area-inset-top))]",
  "data-[side=left]:h-full data-[side=right]:h-full data-[side=left]:max-w-[calc(100vw-var(--ok-space-inset-xl))] data-[side=right]:max-w-[calc(100vw-var(--ok-space-inset-xl))]",
  "data-[side=left]:ltr:border-e data-[side=left]:rtl:border-s data-[side=right]:ltr:border-s data-[side=right]:rtl:border-e",
  // A sheet with another open above it steps back as that one rises, by `--drawer-stack`, which the
  // drawer eases from 0 to 1. Reduced motion leaves it where it is.
  "[scale:calc(1-var(--drawer-stack,0)*0.04)] motion-reduce:[scale:none] data-[side=bottom]:origin-bottom data-[side=top]:origin-top",
  // What a pull past the edge would uncover is covered by a strip of the sheet's own color.
  "after:pointer-events-none after:absolute after:bg-inherit",
  "data-[side=bottom]:after:inset-x-0 data-[side=bottom]:after:top-full data-[side=bottom]:after:h-24",
  "data-[side=top]:after:inset-x-0 data-[side=top]:after:bottom-full data-[side=top]:after:h-24",
  "data-[side=left]:after:inset-y-0 data-[side=left]:after:w-24 data-[side=left]:ltr:after:end-full data-[side=left]:rtl:after:start-full",
  "data-[side=right]:after:inset-y-0 data-[side=right]:after:w-24 data-[side=right]:ltr:after:start-full data-[side=right]:rtl:after:end-full",
].join(" ");

// How wide it is: the largest width a sheet from the top or the bottom takes, and the width of one
// from a side. A side sheet always leaves a strip of the page to press on.
const SIZE: Record<DrawerSize, string> = {
  sm: "data-[side=bottom]:max-w-sm data-[side=top]:max-w-sm data-[side=left]:w-64 data-[side=right]:w-64",
  default:
    "data-[side=bottom]:max-w-lg data-[side=top]:max-w-lg data-[side=left]:w-80 data-[side=right]:w-80",
  lg: "data-[side=bottom]:max-w-2xl data-[side=top]:max-w-2xl data-[side=left]:w-96 data-[side=right]:w-96",
  xl: "data-[side=bottom]:max-w-4xl data-[side=top]:max-w-4xl data-[side=left]:w-lg data-[side=right]:w-lg",
  full: "data-[side=bottom]:max-w-none data-[side=top]:max-w-none data-[side=left]:w-full data-[side=right]:w-full",
};

type DrawerContentProps<Payload = unknown> = Omit<
  React.ComponentProps<typeof DrawerContentPrimitive<Payload>>,
  "className" | "children"
> & {
  className?: string;
  /** What is in the sheet. A function receives its state: `snapPoint`, `expanded`, `dragging`, `interactive`, `side` and the trigger's `payload`. */
  children?: React.ReactNode | ((state: DrawerContentState<Payload>) => React.ReactNode);
  /** The width of the sheet: the largest of one from the top or the bottom, the width of one from a side. */
  size?: DrawerSize;
  /**
   * The bar at the edge a sheet is dragged by. `"grip"` (the default) is a decorative bar, for a
   * sheet that opens and closes; `"button"` is a handle that steps through `snapPoints` by a press,
   * the arrow keys, Home and End; `false` has none. A sheet from a side shows none of them.
   */
  handle?: DrawerHandleStyle;
  /** The name of the `"button"` handle, in the page's language by default. */
  handleLabel?: string;
  /** A close button in the corner of the sheet, named from the page's language. Off by default. */
  showClose?: boolean;
  /** The dim behind the sheet. On by default; turn it off to place a `DrawerBackdrop` yourself. */
  backdrop?: boolean;
};

/**
 * The sheet, with the dim behind it. Give it a `DrawerTitle` and a `DrawerDescription`, or an
 * `aria-label`, so the dialog has a name. A sheet from the top or the bottom is as tall as its
 * content up to the screen; give it a `h-*` to make it taller, which is the room the largest snap
 * point can use. Lay out what is in it with `DrawerHeader`, `DrawerBody` and `DrawerFooter`: the
 * body is the part that scrolls.
 */
function DrawerContent<Payload = unknown>({
  className,
  children,
  size = "default",
  handle = "grip",
  handleLabel,
  showClose = false,
  backdrop = true,
  ...props
}: DrawerContentProps<Payload>) {
  const messages = useMessages();

  const extras = (
    <>
      {handle === "grip" ? <DrawerGrip /> : null}
      {handle === "button" ? (
        <DrawerHandle aria-label={handleLabel ?? messages.drawerHandle} />
      ) : null}
      {showClose ? (
        <DrawerClosePrimitive
          aria-label={messages.drawerClose}
          data-slot="drawer-close-button"
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "absolute end-(--ok-space-inset-sm) top-(--ok-space-inset-sm) z-(--ok-z-raised)",
          )}
        >
          <Icon icon={CloseIcon} />
        </DrawerClosePrimitive>
      ) : null}
    </>
  );

  return (
    <>
      {backdrop ? <DrawerBackdrop /> : null}
      <DrawerContentPrimitive<Payload>
        {...props}
        data-size={size}
        className={cn(
          SHEET,
          SIZE[size],
          // The title leaves room for the close button, which sits over the corner.
          showClose && "[--ok-drawer-title-end:var(--ok-control-md)]",
          className,
        )}
      >
        {typeof children === "function" ? (
          (state: DrawerContentState<Payload>) => (
            <>
              {extras}
              {children(state)}
            </>
          )
        ) : (
          <>
            {extras}
            {children}
          </>
        )}
      </DrawerContentPrimitive>
    </>
  );
}

// The bar. A sheet from a side has no use for one, and one from the top has it at the bottom, the
// edge a person drags from, after everything else.
const GRIP =
  "mx-auto -mb-1 h-1 w-10 shrink-0 rounded-(--ok-radius-full) bg-(--ok-fill-4) group-data-[side=left]/drawer:hidden group-data-[side=right]/drawer:hidden group-data-[side=top]/drawer:order-last group-data-[side=top]/drawer:-mt-1 group-data-[side=top]/drawer:mb-0";

/**
 * A decorative bar at the edge of the sheet, for one that has a single resting place. Hidden from
 * assistive technology. `DrawerContent` adds it; use it only to move it.
 */
function DrawerGrip({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div aria-hidden="true" data-slot="drawer-grip" className={cn(GRIP, className)} {...props} />
  );
}

// The handle is a button with a bar in it. The button is a larger target than the bar, and takes
// the focus ring, which the bar alone would be too thin to carry.
const HANDLE = [
  "ok-focus-ring ok-press mx-auto -mt-2 -mb-3 flex h-(--ok-control-xs) w-24 shrink-0 cursor-grab touch-none items-center justify-center rounded-(--ok-radius-control) border-0 bg-transparent p-0 active:cursor-grabbing",
  "before:block before:h-1 before:w-10 before:rounded-(--ok-radius-full) before:bg-(--ok-fill-4) before:transition-colors hover:before:bg-(--ok-fill-strong)",
  "group-data-[side=left]/drawer:hidden group-data-[side=right]/drawer:hidden group-data-[side=top]/drawer:order-last",
].join(" ");

/**
 * The handle of a sheet with `snapPoints`: a press moves it to the next larger one and wraps, the
 * arrow keys along its axis step without wrapping, and Home and End go to the ends. Name it with
 * `aria-label`; `DrawerContent` with `handle="button"` does.
 */
function DrawerHandle({ className, ...props }: React.ComponentProps<typeof DrawerHandlePrimitive>) {
  return (
    <DrawerHandlePrimitive
      {...props}
      className={cn(HANDLE, typeof className === "string" ? className : undefined)}
    />
  );
}

/** The drawer's name: a level 2 heading, the one the dialog is named by. */
function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerTitlePrimitive>) {
  return (
    <DrawerTitlePrimitive
      {...props}
      className={cn(
        "m-0 text-lg leading-snug font-semibold pe-(--ok-drawer-title-end,0px)",
        typeof className === "string" ? className : undefined,
      )}
    />
  );
}

/** What the drawer is for, in a sentence or two. It describes the dialog to a screen reader. */
function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerDescriptionPrimitive>) {
  return (
    <DrawerDescriptionPrimitive
      {...props}
      className={cn(
        "m-0 text-sm text-muted-foreground",
        typeof className === "string" ? className : undefined,
      )}
    />
  );
}

/** The title and the description together, a little closer than the other children of the sheet. */
function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex flex-col gap-(--ok-space-stack-xs) px-(--ok-drawer-pad) text-start",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The part that scrolls: it takes the room between the header and the footer, and a drag on it
 * scrolls it first, then moves the sheet once it is at its top. Put `data-drawer-no-drag` on a
 * surface of your own, such as a canvas, so a drag that starts there does not move the sheet.
 */
function DrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-body"
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain px-(--ok-drawer-pad)",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The buttons that end the task, in a column on a narrow sheet and a row at the end of the line on
 * a wide one. It stays at the bottom of a sheet from a side.
 */
function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex flex-col-reverse gap-(--ok-space-stack-sm) px-(--ok-drawer-pad) sm:flex-row sm:items-center sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A button that closes the drawer. It is unstyled; `render` takes the element to use, usually a
 * Button. `value` is what `onOpenChange` and a controller's `open()` report, and `action` may
 * return a Promise that keeps the sheet open while it runs.
 */
function DrawerClose(props: React.ComponentProps<typeof DrawerClosePrimitive>) {
  return <DrawerClosePrimitive {...props} />;
}

/**
 * An element of the page that follows the sheet as it opens and is dragged, such as the page
 * behind: it scales back, and goes back when the sheet closes. `keyframes` run from collapsed to
 * fully expanded; the default shrinks it a little and rounds its corners with the theme's surface
 * radius. An outlet outside the drawer takes the same `controller`.
 */
function DrawerOutlet({
  keyframes = { scale: [1, 0.95], borderRadius: ["0px", "var(--ok-radius-surface-lg)"] },
  className,
  ...props
}: React.ComponentProps<typeof DrawerOutletPrimitive>) {
  return (
    <DrawerOutletPrimitive
      {...props}
      keyframes={keyframes}
      className={cn(
        "overflow-hidden bg-background",
        typeof className === "string" ? className : undefined,
      )}
    />
  );
}

/**
 * The keys of the trigger's `shortcut`, such as `⌘J` or `Ctrl+J`, inside the trigger. Keys read
 * left to right and use Western digits in every language, so it keeps its own direction. It is
 * hidden from assistive technology: the trigger carries `aria-keyshortcuts` instead.
 */
function DrawerShortcut({
  className,
  ...props
}: React.ComponentProps<typeof DrawerShortcutPrimitive>) {
  return (
    <DrawerShortcutPrimitive
      dir="ltr"
      {...props}
      className={cn(
        "ms-2 inline-block whitespace-nowrap text-xs tabular-nums opacity-70 [unicode-bidi:isolate]",
        typeof className === "string" ? className : undefined,
      )}
    />
  );
}

export {
  createDrawerController,
  Drawer,
  DrawerBackdrop,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerGrip,
  DrawerHandle,
  DrawerHeader,
  DrawerOutlet,
  DrawerShortcut,
  DrawerTitle,
  DrawerTrigger,
};
export type {
  DrawerContentProps,
  DrawerHandleStyle,
  DrawerProps,
  DrawerSide,
  DrawerSize,
  DrawerTriggerProps,
  SnapPoint,
};
