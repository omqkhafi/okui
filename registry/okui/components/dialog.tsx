// SPDX-License-Identifier: Apache-2.0
"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import {
  AlertDialog as AlertDialogPrimitive,
  AlertDialogBackdrop as AlertDialogBackdropPrimitive,
  AlertDialogClose as AlertDialogClosePrimitive,
  AlertDialogContent as AlertDialogContentPrimitive,
  AlertDialogDescription as AlertDialogDescriptionPrimitive,
  AlertDialogShortcut as AlertDialogShortcutPrimitive,
  AlertDialogTitle as AlertDialogTitlePrimitive,
  AlertDialogTrigger as AlertDialogTriggerPrimitive,
  createAlertDialogController,
  createConfirm,
} from "@ui-sdk/react/alert-dialog";
import {
  createDialogController,
  Dialog as DialogPrimitive,
  DialogBackdrop as DialogBackdropPrimitive,
  DialogClose as DialogClosePrimitive,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  DialogShortcut as DialogShortcutPrimitive,
  DialogTitle as DialogTitlePrimitive,
  DialogTrigger as DialogTriggerPrimitive,
  type DialogContentState,
} from "@ui-sdk/react/dialog";
import * as React from "react";

import { Button, buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { cn } from "@/lib/utils";

// Whether the page is dimmed behind the dialog: only a modal one (`true`) dims it, because one
// that leaves the page usable cannot have a cover over it. DialogContent reads it from here.
type Modal = boolean | "trap-focus";

const ModalContext = React.createContext<Modal>(true);

type DialogProps = React.ComponentProps<typeof DialogPrimitive>;

/**
 * A task in its own space over the page. Put a `DialogTrigger` and a `DialogContent` in it.
 * `modal` makes the page inert and locks scrolling (`true`, the default), only traps Tab
 * (`"trap-focus"`) or leaves the page alone (`false`). Escape and a press outside close it unless
 * `dismissible` or `closeOnOutsidePress` says otherwise. `presentation="auto"` turns it into a
 * sheet on a small touch screen, and `"sheet"` always does.
 */
function Dialog({ modal = true, pendingAnnouncement, ...props }: DialogProps) {
  const messages = useMessages();
  return (
    <ModalContext.Provider value={modal}>
      <DialogPrimitive
        modal={modal}
        // What a screen reader hears when a Close part's action takes a while, in the page's language.
        pendingAnnouncement={pendingAnnouncement ?? messages.loading}
        {...props}
      />
    </ModalContext.Provider>
  );
}

type AlertDialogProps = React.ComponentProps<typeof AlertDialogPrimitive>;

/**
 * A question that must be answered before the page goes on, such as "Delete this project?". It is
 * always modal, has the `alertdialog` role, starts on its first Close part (the safe answer, put
 * first) and ignores a press outside. Give the Close part that agrees `value="confirm"`.
 */
function AlertDialog({ pendingAnnouncement, ...props }: AlertDialogProps) {
  const messages = useMessages();
  return (
    <ModalContext.Provider value>
      <AlertDialogPrimitive
        pendingAnnouncement={pendingAnnouncement ?? messages.loading}
        {...props}
      />
    </ModalContext.Provider>
  );
}

type DialogTriggerProps = React.ComponentProps<typeof DialogTriggerPrimitive>;

/** The button that opens the dialog. `render` takes the element to use, usually a Button. */
function DialogTrigger(props: DialogTriggerProps) {
  return <DialogTriggerPrimitive {...props} />;
}

/** The button that opens the alert dialog. `render` takes the element to use, usually a Button. */
function AlertDialogTrigger(props: React.ComponentProps<typeof AlertDialogTriggerPrimitive>) {
  return <AlertDialogTriggerPrimitive {...props} />;
}

type Size = "sm" | "default" | "lg" | "full";

// The width a size allows. Every size is as wide as the screen minus a margin until it reaches
// its maximum, so a small screen never clips it. `full` is the whole screen minus the margin.
const SIZES: Record<Size, string> = {
  sm: "max-w-sm",
  default: "max-w-lg",
  lg: "max-w-3xl",
  full: "not-data-[presentation=sheet]:h-[calc(100dvh-2rem)] max-w-none",
};

// The panel: a raised surface with the edge of a card. Its padding is one token, so the body can
// run to the edge and still line up with the header. `flex` is set only while the panel is shown:
// a `display` of its own would replace the browser's `display: none` for a closed one. A dialog
// is centered: its edges and its margin are explicit, because UI SDK takes the browser's popover
// placement away, and its height is its content's, or the edges would stretch it. An alert
// dialog never says how it presents (it cannot be a sheet), so "not a sheet" is what a dialog is.
// A sheet fills the width, loses its lower corners and its shadow, and gets a handle to swipe by;
// UI SDK places and moves it, so nothing here positions it.
const PANEL = [
  "group/dialog ok-text pointer-events-auto w-[calc(100vw-2rem)] flex-col gap-4 overflow-y-auto [&:is(:popover-open,:not([popover],[hidden]))]:flex rounded-(--ok-radius-surface-lg) border border-(--ok-edge) bg-popover p-(--ok-dialog-pad) text-sm whitespace-normal text-popover-foreground shadow-lg outline-none [--ok-dialog-pad:1.5rem] [--ok-edge:var(--border-strong,var(--border))]",
  "not-data-[presentation=sheet]:inset-0 not-data-[presentation=sheet]:m-auto not-data-[presentation=sheet]:h-fit not-data-[presentation=sheet]:max-h-[calc(100dvh-2rem)]",
  "data-[presentation=sheet]:m-0 data-[presentation=sheet]:max-h-(--available-height) data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[max(var(--ok-dialog-pad),env(safe-area-inset-bottom))] data-[presentation=sheet]:shadow-none",
  "data-[presentation=sheet]:before:mx-auto data-[presentation=sheet]:before:-mb-1 data-[presentation=sheet]:before:block data-[presentation=sheet]:before:h-1 data-[presentation=sheet]:before:w-10 data-[presentation=sheet]:before:shrink-0 data-[presentation=sheet]:before:rounded-(--ok-radius-full) data-[presentation=sheet]:before:bg-(--ok-edge)",
].join(" ");

// The enter and exit of a centered dialog. Under reduced motion only a fade is left, as long as
// --ok-popup-fade (--ok-dur-modal is 1ms there, which is no fade at all); otherwise it also grows
// from a little smaller and rises from a little lower, over --ok-dur-modal, the exit a share of
// that. UI SDK keeps the panel mounted until the transition ends. A sheet has none of this: it
// moves with the finger and with its own spring.
const MOTION = [
  "[&:not([data-presentation=sheet])]:transition-opacity [&:not([data-presentation=sheet])]:duration-(--ok-popup-fade) [&:not([data-presentation=sheet])]:ease-(--ok-ease-out) [&:not([data-presentation=sheet]):is([data-starting-style],[data-ending-style])]:opacity-0",
  "motion-safe:[&:not([data-presentation=sheet])]:transition-[opacity,scale,translate] motion-safe:[&:not([data-presentation=sheet])]:duration-(--ok-dur-modal) motion-safe:[&:not([data-presentation=sheet]):is([data-starting-style],[data-ending-style])]:translate-y-2 motion-safe:[&:not([data-presentation=sheet]):is([data-starting-style],[data-ending-style])]:scale-95 motion-safe:[&:not([data-presentation=sheet])[data-ending-style]]:duration-[calc(var(--ok-dur-modal)*var(--ok-popup-exit-ratio))]",
].join(" ");

// The cover. The color is the one every theme dims with; a sheet's own dim is driven by UI SDK.
const BACKDROP = [
  "fixed inset-0 bg-black/50 transition-opacity duration-(--ok-popup-fade) ease-(--ok-ease-out) motion-safe:duration-(--ok-dur-modal)",
  "data-starting-style:opacity-0 data-ending-style:opacity-0",
  "motion-safe:data-ending-style:duration-[calc(var(--ok-dur-modal)*var(--ok-popup-exit-ratio))]",
].join(" ");

type ContentExtras = {
  /** How wide it may be: `sm`, `default`, `lg`, or `full` for the whole screen. */
  size?: Size;
  /** The dim over the page. On by default for a modal dialog, off for one that leaves the page usable. */
  overlay?: boolean;
  className?: string;
};

type DialogContentProps<Payload = unknown> = Omit<
  React.ComponentProps<typeof DialogContentPrimitive<Payload>>,
  "className" | "children"
> &
  ContentExtras & {
    /** What is in the panel. A function receives its state, whose `payload` is the one of the trigger that opened it. */
    children?: React.ReactNode | ((state: DialogContentState<Payload>) => React.ReactNode);
    /** A close button in the corner of the panel, named from the page's language. Off by default. */
    showClose?: boolean;
  };

type AlertDialogContentProps<Payload = unknown> = Omit<
  React.ComponentProps<typeof AlertDialogContentPrimitive<Payload>>,
  "className" | "children"
> &
  ContentExtras & {
    children?: React.ReactNode | ((state: DialogContentState<Payload>) => React.ReactNode);
  };

type SurfaceProps = {
  Backdrop: typeof DialogBackdropPrimitive;
  Content: typeof DialogContentPrimitive;
  size: Size;
  overlay?: boolean;
  showClose?: boolean;
  className?: string;
  children?: React.ReactNode | ((state: DialogContentState<unknown>) => React.ReactNode);
} & Record<string, unknown>;

// What the dialog and the alert dialog share: the cover, the panel, its motion and, for a dialog,
// the corner button.
function Surface({
  Backdrop,
  Content,
  size,
  overlay,
  showClose = false,
  className,
  children,
  ...props
}: SurfaceProps) {
  const modal = React.useContext(ModalContext);
  const messages = useMessages();
  const dim = overlay ?? modal === true;

  const close = showClose ? (
    <DialogClosePrimitive
      aria-label={messages.dialogClose}
      data-slot="dialog-close-button"
      className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "absolute end-3 top-3")}
    >
      <Icon icon={Cancel01Icon} />
    </DialogClosePrimitive>
  ) : null;

  return (
    <>
      {dim ? <Backdrop className={BACKDROP} /> : null}
      <Content
        {...props}
        data-size={size}
        className={cn(
          PANEL,
          MOTION,
          SIZES[size],
          // The title leaves room for the close button, which sits over the corner.
          showClose && "[--ok-dialog-title-end:2rem]",
          className,
        )}
      >
        {typeof children === "function" ? (
          (state: DialogContentState<unknown>) => (
            <>
              {children(state)}
              {close}
            </>
          )
        ) : (
          <>
            {children}
            {close}
          </>
        )}
      </Content>
    </>
  );
}

/**
 * The panel, with the cover behind it. Give it a `DialogTitle` and a `DialogDescription`, or an
 * `aria-label`, so the dialog has a name. A `DialogBody` between the header and the footer scrolls
 * when the panel does not fit the screen, with the header and the footer in view.
 */
function DialogContent<Payload = unknown>({
  size = "default",
  ...props
}: DialogContentProps<Payload>) {
  return (
    <Surface
      {...(props as Record<string, unknown>)}
      size={size}
      Backdrop={DialogBackdropPrimitive}
      Content={DialogContentPrimitive as unknown as typeof DialogContentPrimitive}
    />
  );
}

/**
 * The panel of an alert dialog, with the cover behind it. It has no corner button: the answer is
 * one of its Close parts.
 */
function AlertDialogContent<Payload = unknown>({
  size = "sm",
  ...props
}: AlertDialogContentProps<Payload>) {
  return (
    <Surface
      {...(props as Record<string, unknown>)}
      size={size}
      Backdrop={AlertDialogBackdropPrimitive as unknown as typeof DialogBackdropPrimitive}
      Content={AlertDialogContentPrimitive as unknown as typeof DialogContentPrimitive}
    />
  );
}

const TITLE = "m-0 text-lg leading-snug font-semibold pe-(--ok-dialog-title-end,0)";
const DESCRIPTION = "m-0 text-sm text-muted-foreground";

/** The dialog's name: a level 2 heading, the one the dialog is named by. */
function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogTitlePrimitive>) {
  return <DialogTitlePrimitive {...props} className={cn(TITLE, className)} />;
}

/** What the dialog is for, in a sentence or two. It describes the dialog to a screen reader. */
function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogDescriptionPrimitive>) {
  return <DialogDescriptionPrimitive {...props} className={cn(DESCRIPTION, className)} />;
}

/** The alert dialog's question, a level 2 heading. */
function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogTitlePrimitive>) {
  return <AlertDialogTitlePrimitive {...props} className={cn(TITLE, className)} />;
}

/** What answering does, in a sentence or two. It describes the alert dialog to a screen reader. */
function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogDescriptionPrimitive>) {
  return <AlertDialogDescriptionPrimitive {...props} className={cn(DESCRIPTION, className)} />;
}

/** The title and the description together, a little closer than the other children of the panel. */
function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex shrink-0 flex-col gap-1.5 text-start", className)}
      {...props}
    />
  );
}

/**
 * The part that scrolls. It runs to the edges of the panel, so the scroll bar sits at the edge and
 * a focus ring at the side is not clipped, and it keeps the panel's padding inside, so what is in
 * it lines up with the header and the footer.
 */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        "-mx-(--ok-dialog-pad) min-h-0 flex-1 overflow-y-auto px-(--ok-dialog-pad) py-1 -my-1",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A row for the buttons that end the task, at the end of the line; in a right-to-left page the end
 * is the left. The first button is the one that backs out, the last the one that goes on. On a
 * narrow screen they stack, the one that goes on on top.
 */
function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex shrink-0 flex-wrap items-center justify-end gap-2 max-sm:flex-col-reverse max-sm:items-stretch",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A button that closes the dialog. It is unstyled; `render` takes the element to use, usually a
 * Button: `<DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>`. `value` is
 * what `onOpenChange` and a controller report as the `returnValue`.
 */
function DialogClose(props: React.ComponentProps<typeof DialogClosePrimitive>) {
  return <DialogClosePrimitive {...props} />;
}

/** A button that closes the alert dialog. It is unstyled; see `AlertDialogCancel` and `AlertDialogAction`. */
function AlertDialogClose(props: React.ComponentProps<typeof AlertDialogClosePrimitive>) {
  return <AlertDialogClosePrimitive {...props} />;
}

/** The answer that backs out: an outline Button that closes the alert dialog. Put it first. */
function AlertDialogCancel(props: React.ComponentProps<typeof AlertDialogClosePrimitive>) {
  return <AlertDialogClosePrimitive render={<Button variant="outline" />} {...props} />;
}

type AlertDialogActionProps = React.ComponentProps<typeof AlertDialogClosePrimitive> & {
  /**
   * The action cannot be undone, such as a deletion. The button is a destructive one, and it carries
   * `data-agent-confirm`, so an agent asks a person before it presses it.
   */
  destructive?: boolean;
};

/**
 * The answer that goes on: a Button that closes the alert dialog with `value="confirm"`, the value
 * `createConfirm` reads as a yes. Its `action` may return a Promise to keep the dialog open, with
 * the button busy, until the work is done.
 */
function AlertDialogAction({ destructive = false, ...props }: AlertDialogActionProps) {
  return (
    <AlertDialogClosePrimitive
      value="confirm"
      render={<Button variant={destructive ? "destructive" : "default"} />}
      {...props}
    />
  );
}

/**
 * The keys of the trigger's `shortcut`, such as `⌘J` or `Ctrl+J`, inside the trigger. Keys read left
 * to right and use Western digits in every language, so it keeps its own direction. It is hidden
 * from assistive technology: the trigger carries `aria-keyshortcuts` instead.
 */
function DialogShortcut({
  className,
  ...props
}: React.ComponentProps<typeof DialogShortcutPrimitive>) {
  return (
    <DialogShortcutPrimitive
      dir="ltr"
      {...props}
      className={cn(
        "ms-2 inline-block whitespace-nowrap text-xs tabular-nums opacity-70 [unicode-bidi:isolate]",
        className,
      )}
    />
  );
}

/** The same keys for an alert dialog's trigger. */
function AlertDialogShortcut({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogShortcutPrimitive>) {
  return (
    <AlertDialogShortcutPrimitive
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  DialogFooter as AlertDialogFooter,
  DialogHeader as AlertDialogHeader,
  AlertDialogShortcut,
  AlertDialogTitle,
  AlertDialogTrigger,
  createAlertDialogController,
  createConfirm,
  createDialogController,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
};
export type {
  AlertDialogActionProps,
  AlertDialogContentProps,
  AlertDialogProps,
  DialogContentProps,
  DialogProps,
  DialogTriggerProps,
};
