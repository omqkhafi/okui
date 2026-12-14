// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  createToaster,
  toast,
  Toast as ToastPrimitive,
  ToastAction as ToastActionPrimitive,
  ToastClose as ToastClosePrimitive,
  ToastDescription as ToastDescriptionPrimitive,
  ToastRegion as ToastRegionPrimitive,
  ToastTitle as ToastTitlePrimitive,
  type ToastActionDetails,
  type ToastButtonState,
  type ToastData,
  type ToastItem,
  type ToastOptions,
  type ToastRegionProps as ToastRegionPrimitiveProps,
  type ToastState,
  type ToastType,
  type Toaster as ToasterType,
} from "@ui-sdk/react/toast";
import type { VariantProps } from "class-variance-authority";
import * as React from "react";

import { buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { useFeedback, type FeedbackEvent } from "@/lib/okui/feedback";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { CloseIcon } from "@/lib/okui/icons/close";
import { CloseCircleIcon } from "@/lib/okui/icons/close-circle";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";
import { cn } from "@/lib/utils";

type ButtonVariants = VariantProps<typeof buttonVariants>;
type ToastPosition =
  | "top-start"
  | "top-center"
  | "top-end"
  | "bottom-start"
  | "bottom-center"
  | "bottom-end";

const POSITIONS: Record<ToastPosition, ["top" | "bottom", "start" | "center" | "end"]> = {
  "top-start": ["top", "start"],
  "top-center": ["top", "center"],
  "top-end": ["top", "end"],
  "bottom-start": ["bottom", "start"],
  "bottom-center": ["bottom", "center"],
  "bottom-end": ["bottom", "end"],
};

// The viewport: a fixed box on the chosen edge, one toast wide, and as tall as the newest toast
// (or, once the stack is open, as all of them). UI SDK renders it in the top layer, as a popover,
// so the browser's own box for that is reset first. `start` and `end` are the logical edges, and a
// centered one takes its margin from `auto` on both sides, which is right in both directions.
// --ok-toast-dir is which way an older toast moves: up from a bottom edge, down from a top one.
const REGION = [
  "group/toast-region ok-text fixed inset-auto m-0 box-border w-[min(24rem,calc(100vw-2rem))] overflow-visible border-0 bg-transparent p-0 text-foreground",
  "[--ok-toast-peek:0.75rem] [--ok-toast-dir:1] data-[side=bottom]:[--ok-toast-dir:-1]",
  "h-(--toast-front-height) data-expanded:h-[calc(var(--toast-stack-height)_+_(var(--toast-count)_-_1)_*_var(--ok-toast-peek))]",
  "transition-[height] duration-(--ok-dur-modal) ease-(--ok-ease-out)",
  "data-[side=bottom]:bottom-[calc(max(1rem,env(safe-area-inset-bottom))_+_var(--keyboard-inset,0px))] data-[side=top]:top-[max(1rem,env(safe-area-inset-top))]",
  "data-[align=start]:start-4 data-[align=end]:end-4 data-[align=center]:inset-x-0 data-[align=center]:mx-auto",
].join(" ");

type ToastRegionProps = Omit<ToastRegionPrimitiveProps, "className" | "children"> & {
  className?: string;
  /**
   * Renders each toast, usually with `Toast` and its parts. A `Toaster` already does, with the
   * look of the library; a `ToastRegion` is for a layout of your own.
   */
  children?: ToastRegionPrimitiveProps["children"];
  /**
   * Where the region sits: `top` or `bottom` of the page, then `start`, `center` or `end` along it.
   * `start` and `end` follow the writing direction, and so does the swipe that dismisses a toast.
   * `side` and `align` set the two halves one by one and win over it.
   */
  position?: ToastPosition;
  /** `tinted` lays a little of the toast's type color over its surface. */
  variant?: "default" | "tinted";
};

/**
 * The viewport that shows a toaster's toasts, newest first, stacked, in the top layer. Place it
 * once near the root of the app. While it has toasts it is a landmark named from the page's
 * language; F6 (or `shortcut`) moves focus into it and back. Hovering it, or focusing it from the
 * keyboard, opens the stack and pauses every timer.
 */
function ToastRegion({
  className,
  position = "bottom-end",
  side,
  align,
  variant = "default",
  pendingAnnouncement,
  "aria-label": label,
  ...props
}: ToastRegionProps) {
  const messages = useMessages();
  const [edge, along] = POSITIONS[position];
  return (
    <ToastRegionPrimitive
      data-variant={variant}
      {...props}
      side={side ?? edge}
      align={align ?? along}
      aria-label={label ?? messages.toastRegion}
      pendingAnnouncement={pendingAnnouncement ?? messages.toastPending}
      className={cn(REGION, className)}
    />
  );
}

// One toast: a raised surface with the radius of a Popover. The SDK gives each toast
// its place in the stack (--toast-index, --toast-offset) and its own height (--toast-height). A
// collapsed stack shows the newest in full and the others as thin edges behind it, each a little
// smaller; an open one lays them out with a gap. A toast leaves by sliding off the edge it came
// from, or on along the swipe that dismissed it. Under reduced motion only the opacity changes,
// over --ok-popup-fade, and the stack moves without easing.
const TOAST = [
  "group/toast ok-text ok-focus-ring pointer-events-auto absolute inset-x-0 z-[calc(100_-_var(--toast-index,0))] box-border flex h-(--toast-height) select-none items-center gap-3 overflow-hidden px-4 py-3 text-sm text-popover-foreground",
  // Flat: no edge, set off by its shadow. In the dark, where a shadow barely shows, the fill is a
  // step off the cards it may cover. More contrast and forced colors get an edge back.
  "rounded-(--ok-radius-surface) bg-popover shadow-lg dark:bg-[color-mix(in_oklab,var(--popover),var(--popover-foreground)_7%)]",
  "contrast-more:border contrast-more:border-(--border-strong,var(--border)) forced-colors:border",
  // The toasts behind in a closed stack are told apart by their fill, not by a line.
  "not-data-front:not-data-expanded:bg-[color-mix(in_oklab,var(--popover),var(--popover-foreground)_6%)] dark:not-data-front:not-data-expanded:bg-[color-mix(in_oklab,var(--popover),var(--popover-foreground)_14%)]",
  "group-data-[variant=tinted]/toast-region:bg-[color-mix(in_oklab,var(--ok-toast-tone)_8%,var(--popover))]",
  "[--ok-toast-tone:var(--muted-foreground)] data-[type=success]:[--ok-toast-tone:var(--success)] data-[type=warning]:[--ok-toast-tone:var(--warning)] data-[type=info]:[--ok-toast-tone:var(--info)] data-[type=error]:[--ok-toast-tone:var(--destructive)]",
  "group-data-[side=bottom]/toast-region:bottom-0 group-data-[side=bottom]/toast-region:origin-bottom group-data-[side=top]/toast-region:top-0 group-data-[side=top]/toast-region:origin-top",
  "[--y:calc(var(--toast-index,0)_*_var(--ok-toast-peek)_*_var(--ok-toast-dir))]",
  "[translate:calc(var(--toast-swipe-x,0px)_+_var(--ok-toast-out-x,0px))_calc(var(--y)_+_var(--toast-swipe-y,0px)_+_var(--ok-toast-out-y,0px))]",
  "[scale:calc(1_-_var(--toast-index,0)_*_0.05)]",
  "not-data-front:not-data-expanded:h-(--toast-front-height)",
  "data-expanded:[--y:calc((var(--toast-offset,0px)_+_var(--toast-index,0)_*_var(--ok-toast-peek))_*_var(--ok-toast-dir))] data-expanded:[scale:1]",
  "transition-[translate,scale,opacity,height] duration-(--ok-dur-modal) ease-(--ok-ease-out) motion-reduce:transition-[opacity] motion-reduce:duration-(--ok-popup-fade)",
  "data-starting-style:opacity-0 data-starting-style:transition-none motion-safe:data-front:data-starting-style:[--y:calc(var(--ok-toast-dir)_*_-100%)]",
  "data-ending-style:opacity-0 data-swiping:transition-none",
  "motion-safe:data-front:data-ending-style:not-data-swipe-direction:[--ok-toast-out-y:calc(var(--ok-toast-dir)_*_-100%)]",
  "motion-safe:data-[swipe-direction=left]:[--ok-toast-out-x:-120%] motion-safe:data-[swipe-direction=right]:[--ok-toast-out-x:120%] motion-safe:data-[swipe-direction=up]:[--ok-toast-out-y:-120%] motion-safe:data-[swipe-direction=down]:[--ok-toast-out-y:120%]",
].join(" ");

type ToastProps = Omit<React.ComponentProps<typeof ToastPrimitive>, "className"> & {
  className?: string;
};

// A toast behind the newest one in a closed stack, and one that is leaving, cannot be reached:
// it is `inert`, so Tab and a screen reader's cursor skip it. Opening the stack lifts that.
function hidden(state: ToastState) {
  return state.leaving || (!state.expanded && state.index > 0) || undefined;
}

/**
 * One toast, inside a `ToastRegion`. Swipe it toward the edge it sits on, or toward the end it is
 * aligned to, or press Escape on it, to dismiss it; a toast made with `dismissible: false` cannot
 * be. Its parts are `ToastTitle`, `ToastDescription`, `ToastAction` and `ToastClose`.
 */
function Toast({ className, render, ...props }: ToastProps) {
  return (
    <ToastPrimitive
      {...props}
      render={render ?? ((element, state) => <li {...element} inert={hidden(state)} />)}
      className={cn(TOAST, className)}
    />
  );
}

/** The toast's title, from its data when there are no children. */
function ToastTitle({
  className,
  ...props
}: Omit<React.ComponentProps<typeof ToastTitlePrimitive>, "className"> & { className?: string }) {
  return (
    <ToastTitlePrimitive
      {...props}
      className={cn("m-0 text-sm leading-5 font-medium text-pretty", className)}
    />
  );
}

/** What the toast says in more words, from its data when there are no children. */
function ToastDescription({
  className,
  ...props
}: Omit<React.ComponentProps<typeof ToastDescriptionPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <ToastDescriptionPrimitive
      {...props}
      className={cn("m-0 text-sm leading-5 text-pretty text-muted-foreground", className)}
    />
  );
}

type ToastActionProps = Omit<React.ComponentProps<typeof ToastActionPrimitive>, "className"> & {
  className?: string;
  /** The Button look of the action. `default` is the solid one. */
  variant?: NonNullable<ButtonVariants["variant"]>;
  /** The Button size of the action. */
  size?: NonNullable<ButtonVariants["size"]>;
};

/**
 * The toast's action, like Undo: a Button, or a link when the action was given an `href`. It
 * renders the action's label when it has no children. A Promise from its handler keeps the toast
 * open and the button pending until it settles. `variant="destructive"` marks it for agents, as a
 * destructive Button is.
 */
function ToastAction({ className, variant = "default", size = "sm", ...props }: ToastActionProps) {
  const messages = useMessages();
  return (
    <ToastActionPrimitive
      data-agent-confirm={variant === "destructive" ? messages.confirmByPerson : undefined}
      {...props}
      className={cn(
        buttonVariants({ variant, size }),
        "data-pending:cursor-progress data-pending:opacity-70",
        className,
      )}
    />
  );
}

type ToastCloseProps = Omit<React.ComponentProps<typeof ToastClosePrimitive>, "className"> & {
  className?: string;
};

/**
 * Closes the toast. With no children it is a small icon button named from the page's language;
 * with children it is a quiet text button, like Dismiss. With an `action`, that runs first, and a
 * Promise from it keeps the toast open until it settles.
 */
function ToastClose({ className, children, ...props }: ToastCloseProps) {
  const messages = useMessages();
  const bare = children === undefined || children === null;
  return (
    <ToastClosePrimitive
      aria-label={bare ? messages.toastClose : undefined}
      {...props}
      className={cn(
        buttonVariants({ variant: "ghost", size: bare ? "icon-xs" : "sm" }),
        "data-pending:cursor-progress data-pending:opacity-70",
        className,
      )}
    >
      {bare ? <Icon icon={CloseIcon} /> : children}
    </ToastClosePrimitive>
  );
}

const ICONS = {
  success: CheckCircleIcon,
  info: InfoCircleIcon,
  warning: AlertIcon,
  error: CloseCircleIcon,
} as const;

// The icon of a type, in the type's color. A toast that is loading shows the library's spinner. A
// default toast has none unless `icons.default` gives it one. It says nothing a screen reader
// needs: the type is in the title's words, and an error is announced assertively.
function TypeIcon({
  type,
  icons,
}: {
  type: ToastType;
  icons?: Partial<Record<ToastType, React.ReactNode>>;
}) {
  const given = icons?.[type];
  const content =
    given !== undefined ? (
      given
    ) : type === "loading" ? (
      <span className="ok-spinner [--ok-spinner-size:1.125rem]" />
    ) : type === "default" ? null : (
      <Icon icon={ICONS[type]} className="size-5" />
    );
  return content ? (
    <span
      data-slot="toast-icon"
      aria-hidden="true"
      className="flex size-5 shrink-0 items-center justify-center self-start text-(--ok-toast-tone)"
    >
      {content}
    </span>
  ) : null;
}

type ToasterProps = Omit<ToastRegionProps, "children"> & {
  /** Renders each toast yourself, instead of the library's look. */
  children?: ToastRegionProps["children"];
  /** A close button on every toast that can be dismissed. Off by default: swiping and Escape close it. */
  closeButton?: boolean;
  /** Icons of your own for the types, `default` included. A type left out keeps the library's. */
  icons?: Partial<Record<ToastType, React.ReactNode>>;
};

// What a toast of each type reports when it arrives. A loading toast says nothing yet: its result
// is a toast of its own.
const ARRIVAL: Partial<Record<ToastType, FeedbackEvent>> = {
  success: "success",
  error: "error",
  warning: "warning",
  info: "notify",
  default: "notify",
};

/**
 * Reports a toast that arrives, once, by its type. The page made it, not a person, so the source is
 * `system`; a handler that answers it with a sound makes the toast audible as well as visible.
 */
function useArrivalFeedback(type: ToastType) {
  const emit = useFeedback();
  const reported = React.useRef(false);
  React.useEffect(() => {
    const event = ARRIVAL[type];
    if (!event || reported.current) return;
    reported.current = true;
    emit(event, { source: "system" });
  }, [type, emit]);
}

/** What a destructive action says about itself: `toast(..., { data: { destructive: true } })`. */
function isDestructive(data: ToastData<React.ReactNode>) {
  return (data.data as { destructive?: boolean } | null | undefined)?.destructive === true;
}

function ToastContent({
  data,
  closeButton,
  icons,
}: {
  data: ToastData<React.ReactNode>;
  closeButton: boolean;
  icons?: Partial<Record<ToastType, React.ReactNode>>;
}) {
  useArrivalFeedback(data.type);
  const closable = closeButton && data.dismissible !== false;
  const buttons = Boolean(data.cancel || data.action || closable);
  return (
    <>
      <TypeIcon type={data.type} icons={icons} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <ToastTitle />
        <ToastDescription />
      </div>
      {buttons ? (
        <div className="flex shrink-0 items-center gap-1.5">
          {data.cancel ? (
            <ToastClose action={data.cancel.onCancel}>{data.cancel.label}</ToastClose>
          ) : null}
          {data.action ? (
            <ToastAction variant={isDestructive(data) ? "destructive" : "default"}>
              {(state: ToastButtonState) =>
                state.pending ? (
                  <>
                    <span className="ok-spinner" aria-hidden="true" />
                    {data.action?.label}
                  </>
                ) : (
                  data.action?.label
                )
              }
            </ToastAction>
          ) : null}
          {closable ? <ToastClose /> : null}
        </div>
      ) : null}
    </>
  );
}

/**
 * The region with the library's toasts in it: the icon of the type, the title and the description,
 * a cancel button, the action and, with `closeButton`, a close button. Place it once. It takes the
 * shared `toast` unless it is given a `toaster` made by `createToaster()`, so a second one can have
 * toasts of its own.
 */
function Toaster({ children, closeButton = false, icons, ...props }: ToasterProps) {
  return (
    <ToastRegion {...props}>
      {children ??
        ((data: ToastData<React.ReactNode>) => (
          <Toast>
            <ToastContent data={data} closeButton={closeButton} icons={icons} />
          </Toast>
        ))}
    </ToastRegion>
  );
}

/**
 * A toaster of this component's own, for a region that is not the app's: made once, and its toasts
 * closed when the component goes away. `options` are read on the first render only, so a `duration`
 * is set once.
 */
function useToaster<Content = React.ReactNode>(options?: Parameters<typeof createToaster>[0]) {
  const [toaster] = React.useState(() => createToaster<Content>(options));
  React.useEffect(
    () => () => {
      toaster.dismiss();
    },
    [toaster],
  );
  return toaster;
}

export {
  createToaster,
  toast,
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  Toaster,
  ToastTitle,
  useToaster,
};
export type {
  ToastActionDetails,
  ToastActionProps,
  ToastCloseProps,
  ToastData,
  ToasterProps,
  ToasterType,
  ToastItem,
  ToastOptions,
  ToastPosition,
  ToastProps,
  ToastRegionProps,
  ToastType,
};
