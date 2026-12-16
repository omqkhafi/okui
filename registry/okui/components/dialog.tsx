// SPDX-License-Identifier: Apache-2.0
"use client";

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
import { useOpenFeedback } from "@/lib/okui/feedback";
import { CloseIcon } from "@/lib/okui/icons/close";
import { cn } from "@/lib/utils";

// Whether the page is dimmed behind the dialog: only a modal one (`true`) dims it, because one
// that leaves the page usable cannot have a cover over it. `alert` says which UI SDK parts the
// dialog is made of: an alert dialog is a different primitive, with its own role, focus and
// dismissal, so every part below reads it from here and picks its own.
type Modal = boolean | "trap-focus";

type Mode = { modal: Modal; alert: boolean };

const DIALOG_MODE: Mode = { modal: true, alert: false };
const ALERT_MODE: Mode = { modal: true, alert: true };

const ModeContext = React.createContext<Mode>(DIALOG_MODE);

type Parts = {
  Trigger: typeof DialogTriggerPrimitive;
  Backdrop: typeof DialogBackdropPrimitive;
  Content: typeof DialogContentPrimitive;
  Title: typeof DialogTitlePrimitive;
  Description: typeof DialogDescriptionPrimitive;
  Close: typeof DialogClosePrimitive;
  Shortcut: typeof DialogShortcutPrimitive;
};

// The two sets have the same parts and the same props, so one type describes both.
const DIALOG_PARTS: Parts = {
  Trigger: DialogTriggerPrimitive,
  Backdrop: DialogBackdropPrimitive,
  Content: DialogContentPrimitive,
  Title: DialogTitlePrimitive,
  Description: DialogDescriptionPrimitive,
  Close: DialogClosePrimitive,
  Shortcut: DialogShortcutPrimitive,
};

const ALERT_PARTS = {
  Trigger: AlertDialogTriggerPrimitive,
  Backdrop: AlertDialogBackdropPrimitive,
  Content: AlertDialogContentPrimitive,
  Title: AlertDialogTitlePrimitive,
  Description: AlertDialogDescriptionPrimitive,
  Close: AlertDialogClosePrimitive,
  Shortcut: AlertDialogShortcutPrimitive,
} as unknown as Parts;

function useParts(): Parts {
  return React.useContext(ModeContext).alert ? ALERT_PARTS : DIALOG_PARTS;
}

type DialogOptions = React.ComponentProps<typeof DialogPrimitive>;
type AlertOptions = React.ComponentProps<typeof AlertDialogPrimitive>;

type DialogProps = Omit<DialogOptions, "controller"> & {
  /**
   * Makes it an alert dialog, a question that must be answered before the page goes on, such as
   * "Delete this project?". It has the `alertdialog` role, is always modal, ignores a press outside,
   * never becomes a sheet and starts on its first Close part, the safe answer, so put it first.
   * `modal`, `closeOnOutsidePress` and `presentation` do not apply to it, and its content is
   * `size="sm"` unless told otherwise. Off by default.
   */
  alert?: boolean;
  /** Opens, closes and inspects it from anywhere. `createDialogController()`, or for an alert dialog `createConfirm()` or `createAlertDialogController()`. */
  controller?: DialogOptions["controller"] | AlertOptions["controller"];
};

/**
 * A task in its own space over the page. Put a `DialogTrigger` and a `DialogContent` in it.
 * `modal` makes the page inert and locks scrolling (`true`, the default), only traps Tab
 * (`"trap-focus"`) or leaves the page alone (`false`). Escape and a press outside close it unless
 * `dismissible` or `closeOnOutsidePress` says otherwise. `presentation="auto"` turns it into a
 * sheet on a small touch screen, and `"sheet"` always does. `alert` turns it into an alert dialog.
 */
function Dialog(props: DialogProps) {
  const messages = useMessages();
  // A dialog a person opens or closes reports it to the feedback seam, for sound and haptics.
  const onOpenChange = useOpenFeedback(props.onOpenChange as never);
  const alert = props.alert ?? false;
  const modal = alert ? true : (props.modal ?? true);
  const mode = React.useMemo<Mode>(
    () => (alert ? ALERT_MODE : modal === true ? DIALOG_MODE : { modal, alert: false }),
    [alert, modal],
  );

  // What a screen reader hears when a Close part's action takes a while, in the page's language.
  const announcement = props.pendingAnnouncement ?? messages.loading;

  if (alert) {
    // An alert dialog does not take these: UI SDK decides them.
    const {
      alert: _alert,
      modal: _modal,
      closeOnOutsidePress: _outside,
      presentation: _presentation,
      pendingAnnouncement: _pending,
      ...rest
    } = props;
    return (
      <ModeContext.Provider value={mode}>
        <AlertDialogPrimitive
          {...(rest as AlertOptions)}
          onOpenChange={onOpenChange as never}
          pendingAnnouncement={announcement}
        />
      </ModeContext.Provider>
    );
  }

  const { alert: _alert, modal: _modal, pendingAnnouncement: _pending, ...rest } = props;
  return (
    <ModeContext.Provider value={mode}>
      <DialogPrimitive
        {...(rest as DialogOptions)}
        onOpenChange={onOpenChange as never}
        modal={modal}
        pendingAnnouncement={announcement}
      />
    </ModeContext.Provider>
  );
}

type DialogTriggerProps = React.ComponentProps<typeof DialogTriggerPrimitive>;

/** The button that opens the dialog. `render` takes the element to use, usually a Button. */
function DialogTrigger(props: DialogTriggerProps) {
  const { Trigger } = useParts();
  return <Trigger {...props} />;
}

type Size = "sm" | "default" | "lg" | "full";

// The width a size allows. A dialog is as wide as the screen less a margin until it reaches its
// maximum, so a small screen never clips it (the margin is the panel's inset, below). `full` is the
// whole screen less the margin.
const SIZES: Record<Size, string> = {
  sm: "max-w-sm",
  default: "max-w-lg",
  lg: "max-w-3xl",
  full: "not-data-[presentation=sheet]:h-auto max-w-none",
};

// The panel. It is the modal level of the layer rules: the modal surface (`--ok-surface-modal`) under
// exactly `shadow-xl`, with the hairline of a modal (`--ok-edge-overlay`, clear in light, a faint line
// of the text color in dark) and the edge `ok-edge-contrast` gives back under more contrast and in
// forced colors. Nothing inside it casts a shadow. It sits on the overlay layer, below a popover or a
// tooltip opened from it. `flex` is set only while the panel is shown: a `display` of its own would
// replace the browser's `display: none` for a closed one. A dialog is centered: its edges and its
// margin are explicit, because UI SDK takes the browser's popover placement away, its width is what
// is left between the edges up to the size's maximum (auto margins center it), and its height is its
// content's, or the edges would stretch it. An alert dialog never says how it presents (it cannot be
// a sheet), so "not a sheet" is what a dialog is. A sheet fills the width, loses its lower corners
// and gets a handle to swipe by; UI SDK places and moves it, so nothing here
// positions it. A part set into the panel rounds by what is left of its corner (`rounded-inner`),
// from the two numbers set here.
//
// Component tokens (rule 13), set on the panel and read by its parts:
//   --ok-dialog-pad    the padding of the panel. The body runs to the edge and keeps it inside.
//   --ok-dialog-gap    the space between the parts stacked in the panel.
//   --ok-dialog-title-end  the room the title leaves at its end for the close button. Set only while
//                      the close button is there; the title reads it with 0 as its fallback.
const PANEL = [
  "group/dialog ok-text ok-edge-contrast z-(--ok-z-overlay) pointer-events-auto flex-col gap-(--ok-dialog-gap) overflow-y-auto [&:is(:popover-open,:not([popover],[hidden]))]:flex rounded-(--ok-radius-surface-lg) border border-(--ok-edge-overlay) bg-(--ok-surface-modal) p-(--ok-dialog-pad) text-sm whitespace-normal text-popover-foreground shadow-xl outline-none",
  "[--ok-dialog-pad:var(--ok-space-inset-lg)] [--ok-dialog-gap:var(--ok-space-stack-lg)] [--ok-radius-outer:var(--ok-radius-surface-lg)] [--ok-inset:var(--ok-dialog-pad)]",
  "not-data-[presentation=sheet]:inset-(--ok-space-inset-md) not-data-[presentation=sheet]:m-auto not-data-[presentation=sheet]:h-fit not-data-[presentation=sheet]:w-auto not-data-[presentation=sheet]:max-h-[calc(100dvh-var(--ok-space-inset-md)*2)]",
  "data-[presentation=sheet]:m-0 data-[presentation=sheet]:max-h-(--available-height) data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[max(var(--ok-dialog-pad),env(safe-area-inset-bottom))]",
  "data-[presentation=sheet]:before:mx-auto data-[presentation=sheet]:before:-mb-1 data-[presentation=sheet]:before:block data-[presentation=sheet]:before:h-1 data-[presentation=sheet]:before:w-10 data-[presentation=sheet]:before:shrink-0 data-[presentation=sheet]:before:rounded-(--ok-radius-full) data-[presentation=sheet]:before:bg-(--ok-fill-4)",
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
  "fixed inset-0 z-(--ok-z-overlay) bg-black/50 transition-opacity duration-(--ok-popup-fade) ease-(--ok-ease-out) motion-safe:duration-(--ok-dur-modal)",
  "data-starting-style:opacity-0 data-ending-style:opacity-0",
  "motion-safe:data-ending-style:duration-[calc(var(--ok-dur-modal)*var(--ok-popup-exit-ratio))]",
].join(" ");

type DialogContentProps<Payload = unknown> = Omit<
  React.ComponentProps<typeof DialogContentPrimitive<Payload>>,
  "className" | "children"
> & {
  /** How wide it may be: `sm`, `default`, `lg`, or `full` for the whole screen. `sm` for an alert dialog. */
  size?: Size;
  /** The dim over the page. On by default for a modal dialog, off for one that leaves the page usable. */
  overlay?: boolean;
  className?: string;
  /** What is in the panel. A function receives its state, whose `payload` is the one of the trigger that opened it. */
  children?: React.ReactNode | ((state: DialogContentState<Payload>) => React.ReactNode);
  /**
   * A close button in the corner of the panel, named from the page's language. Off by default. An
   * alert dialog has none: the answer is one of its Close parts.
   */
  showClose?: boolean;
};

/**
 * The panel, with the cover behind it. Give it a `DialogTitle` and a `DialogDescription`, or an
 * `aria-label`, so the dialog has a name. A `DialogBody` between the header and the footer scrolls
 * when the panel does not fit the screen, with the header and the footer in view.
 */
function DialogContent<Payload = unknown>({
  size,
  overlay,
  showClose = false,
  className,
  children,
  ...props
}: DialogContentProps<Payload>) {
  const { modal, alert } = React.useContext(ModeContext);
  const { Backdrop, Content, Close } = useParts();
  const messages = useMessages();
  const dim = overlay ?? modal === true;
  const width = size ?? (alert ? "sm" : "default");

  const close =
    showClose && !alert ? (
      <Close
        aria-label={messages.dialogClose}
        data-slot="dialog-close-button"
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon-sm" }),
          "absolute end-(--ok-space-inset-sm) top-(--ok-space-inset-sm)",
        )}
      >
        <Icon icon={CloseIcon} />
      </Close>
    ) : null;

  return (
    <>
      {dim ? <Backdrop className={BACKDROP} /> : null}
      <Content
        {...(props as Record<string, unknown>)}
        data-size={width}
        className={cn(
          PANEL,
          MOTION,
          SIZES[width],
          // The title leaves room for the close button, which sits over the corner.
          close && "[--ok-dialog-title-end:var(--ok-control-md)]",
          className,
        )}
      >
        {typeof children === "function" ? (
          (state: DialogContentState<unknown>) => (
            <>
              {(children as (state: DialogContentState<unknown>) => React.ReactNode)(state)}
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

const TITLE = "m-0 text-lg leading-snug font-semibold pe-(--ok-dialog-title-end,0px)";
const DESCRIPTION = "m-0 text-sm text-muted-foreground";

/** The dialog's name: a level 2 heading, the one the dialog is named by. For an alert dialog, its question. */
function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogTitlePrimitive>) {
  const { Title } = useParts();
  return <Title {...props} className={cn(TITLE, className)} />;
}

/** What the dialog is for, in a sentence or two. It describes the dialog to a screen reader. */
function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogDescriptionPrimitive>) {
  const { Description } = useParts();
  return <Description {...props} className={cn(DESCRIPTION, className)} />;
}

/** The title and the description together, a little closer than the other children of the panel. */
function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex shrink-0 flex-col gap-(--ok-space-stack-xs) text-start", className)}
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
        "-mx-(--ok-dialog-pad) -my-(--ok-space-stack-xs) min-h-0 flex-1 overflow-y-auto px-(--ok-dialog-pad) py-(--ok-space-stack-xs)",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A row for the buttons that end the task, at the end of the line, which follows the page
 * direction. The first button is the one that backs out, the last the one that goes on. On a
 * narrow screen they stack, the one that goes on on top.
 */
function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex shrink-0 flex-wrap items-center justify-end gap-(--ok-space-stack-sm) max-sm:flex-col-reverse max-sm:items-stretch",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A button that closes the dialog. It is unstyled; `render` takes the element to use, usually a
 * Button: `<DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>`. `value` is
 * what `onOpenChange` and a controller report as the `returnValue`.
 */
function DialogClose(props: React.ComponentProps<typeof DialogClosePrimitive>) {
  const { Close } = useParts();
  return <Close {...props} />;
}

/** The answer that backs out: an outline Button that closes the dialog. Put it first. */
function DialogCancel(props: React.ComponentProps<typeof DialogClosePrimitive>) {
  const { Close } = useParts();
  return <Close render={<Button variant="secondary" />} {...props} />;
}

type DialogActionProps = React.ComponentProps<typeof DialogClosePrimitive> & {
  /**
   * The action cannot be undone, such as a deletion. The button is a destructive one, and it carries
   * `data-agent-confirm`, so an agent asks a person before it presses it.
   */
  destructive?: boolean;
};

/**
 * The answer that goes on: a Button that closes the dialog with `value="confirm"`, the value
 * `createConfirm` reads as a yes. Its `action` may return a Promise to keep the dialog open, with
 * the button busy, until the work is done.
 */
function DialogAction({ destructive = false, ...props }: DialogActionProps) {
  const { Close } = useParts();
  return (
    <Close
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
  const { Shortcut } = useParts();
  return (
    <Shortcut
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
  createAlertDialogController,
  createConfirm,
  createDialogController,
  Dialog,
  DialogAction,
  DialogBody,
  DialogCancel,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
};
export type { DialogActionProps, DialogContentProps, DialogProps, DialogTriggerProps };
