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
import { TONE, type Tone } from "@/lib/okui/tone";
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

// Component tokens (rule 13), written once here, in full, so Tailwind finds each class. They are
// listed in the API table of the docs.
//   --ok-toast-peek   how much of each older toast shows behind the newest, and the gap when open.
//   --ok-toast-pad    the space between a toast's edge and what is in it (--ok-space-inset-sm).
//   --ok-toast-gap    the space between the icon, the words and the buttons (--ok-space-stack-md).
//   --ok-toast-icon   the box of the type's icon (--ok-control-2xl-icon).
//   --ok-toast-width  how wide the region is: 24rem, or the page less --ok-space-inset-xl where that is less.
//   --ok-toast-slide  how far the newest toast slides in from its edge, and out again, of its own height.
//   --ok-toast-swipe  how far a swiped toast goes on, of its own size.
// The last three are in foundation.css, which is where a length of its own or a percentage has a value.

// The viewport: a fixed box on the chosen edge, one toast wide (`--ok-toast-width`), and as tall as
// the newest toast (or, once the stack is open, as all of them). UI SDK renders it in the top layer, as a popover,
// so the browser's own box for that is reset first. `start` and `end` are the logical edges, and a
// centered one takes its margin from `auto` on both sides, which is right in both directions. UI SDK
// centers a region with `left: 50%` and `translate: -50% 0`, which the `auto` margins already do, so
// the translate is cleared or the region would sit half its width too far toward the start. The
// region is on the toast layer (`--ok-z-toast`), above every other layer of the page, for a region
// that is rendered in place and not in the top layer.
const REGION = [
  "group/toast-region ok-text fixed inset-auto z-(--ok-z-toast) m-0 box-border w-(--ok-toast-width) overflow-visible border-0 bg-transparent p-0 text-foreground",
  "[--ok-toast-peek:var(--ok-space-stack-md)]",
  "h-(--toast-front-height) data-expanded:h-[calc(var(--toast-stack-height)_+_(var(--toast-count)_-_1)_*_var(--ok-toast-peek))]",
  "transition-[height] duration-(--ok-dur-modal) ease-(--ok-ease-out)",
  "data-[side=bottom]:bottom-[calc(max(var(--ok-space-inset-md),env(safe-area-inset-bottom))_+_var(--keyboard-inset,0px))] data-[side=top]:top-[max(var(--ok-space-inset-md),env(safe-area-inset-top))]",
  "data-[align=start]:start-(--ok-space-inset-md) data-[align=end]:end-(--ok-space-inset-md) data-[align=center]:inset-x-0 data-[align=center]:mx-auto data-[align=center]:translate-none",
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
  /** `tinted` lays the wash step of the status recipe (`--ok-fill-1`) over its surface. The type is told by the icon. */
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

// One toast: the overlay level of the layer rules, so the float surface (`--ok-surface-float`, a step
// lighter than a card in dark) under exactly `shadow-lg`, with the hairline of an overlay
// (`--ok-edge-overlay`, clear in light, a faint line of the text color in dark) and the edge
// `ok-edge-contrast` gives back under more contrast and in forced colors. Nothing inside it casts a
// shadow. The two numbers a part set into it rounds by (`rounded-inner`) are set here. Its text is
// the `sm` step of the type scale (`ok-step-sm`, with `ok-text` for the taller Arabic line height),
// which the title and the description inherit.
//
// The SDK gives each toast its place in the stack (--toast-index, --toast-offset) and its own height
// (--toast-height). A closed stack shows the newest in full and the others as thin edges behind it,
// each a little smaller and one fill step off the surface; an open one lays them out with a gap. The
// layer of each is the toast layer less its place, so the newest is on top. A toast leaves by sliding
// off the edge it came from, or on along the swipe that dismissed it. Under reduced motion only the
// opacity changes, over --ok-popup-fade, and the stack moves without easing.
//
// `before` is the wash of a `tinted` region (the fill step the status recipe of lib/tone.ts uses for
// a large surface) and `after` the step back of a toast behind the newest. They sit under the
// content and clip to the toast's corners, so neither is a box of its own.
const TOAST = [
  "group/toast ok-text ok-focus-ring ok-edge-contrast pointer-events-auto absolute inset-x-0 z-[calc(var(--ok-z-toast)_-_var(--toast-index,0))] box-border flex h-(--toast-height) select-none items-center gap-(--ok-toast-gap) overflow-hidden p-(--ok-toast-pad) ok-step-sm text-popover-foreground",
  "rounded-(--ok-radius-surface) border border-(--ok-edge-overlay) bg-(--ok-surface-float) shadow-lg",
  "[--ok-toast-pad:var(--ok-space-inset-sm)] [--ok-toast-gap:var(--ok-space-stack-md)] [--ok-toast-icon:var(--ok-control-2xl-icon)] [--ok-radius-outer:var(--ok-radius-surface)] [--ok-inset:var(--ok-toast-pad)]",
  "before:pointer-events-none before:absolute before:inset-0 before:-z-(--ok-z-raised) group-data-[variant=tinted]/toast-region:before:bg-(--ok-fill-1)",
  "after:pointer-events-none after:absolute after:inset-0 after:-z-(--ok-z-raised) not-data-front:not-data-expanded:after:bg-(--ok-fill-2)",
  "group-data-[side=bottom]/toast-region:bottom-0 group-data-[side=bottom]/toast-region:origin-bottom group-data-[side=top]/toast-region:top-0 group-data-[side=top]/toast-region:origin-top",
  "not-data-front:not-data-expanded:h-(--toast-front-height)",
  // Where it sits: the stack's offset, which way an older toast moves (down from a top edge, up from a
  // bottom one), the swipe, and the slide in or out.
  "group-data-[side=top]/toast-region:[--y:calc(var(--toast-index,0)_*_var(--ok-toast-peek))] group-data-[side=bottom]/toast-region:[--y:calc(var(--toast-index,0)_*_var(--ok-toast-peek)_*_-1)]",
  "group-data-[side=top]/toast-region:data-expanded:[--y:calc(var(--toast-offset,0px)_+_var(--toast-index,0)_*_var(--ok-toast-peek))] group-data-[side=bottom]/toast-region:data-expanded:[--y:calc((var(--toast-offset,0px)_+_var(--toast-index,0)_*_var(--ok-toast-peek))_*_-1)]",
  "[translate:calc(var(--toast-swipe-x,0px)_+_var(--ok-toast-out-x,0px))_calc(var(--y)_+_var(--toast-swipe-y,0px)_+_var(--ok-toast-out-y,0px))]",
  "[scale:calc(1_-_var(--toast-index,0)_*_0.05)] data-expanded:scale-100",
  "transition-[translate,scale,opacity,height] duration-(--ok-dur-modal) ease-(--ok-ease-out) motion-reduce:transition-[opacity] motion-reduce:duration-(--ok-popup-fade)",
  "data-starting-style:opacity-0 data-starting-style:transition-none data-ending-style:opacity-0 data-swiping:transition-none",
  "motion-safe:group-data-[side=top]/toast-region:data-front:data-starting-style:[--y:calc(var(--ok-toast-slide)_*_-1)] motion-safe:group-data-[side=bottom]/toast-region:data-front:data-starting-style:[--y:var(--ok-toast-slide)]",
  "motion-safe:group-data-[side=top]/toast-region:data-front:data-ending-style:not-data-swipe-direction:[--ok-toast-out-y:calc(var(--ok-toast-slide)_*_-1)] motion-safe:group-data-[side=bottom]/toast-region:data-front:data-ending-style:not-data-swipe-direction:[--ok-toast-out-y:var(--ok-toast-slide)]",
  "motion-safe:data-[swipe-direction=left]:[--ok-toast-out-x:calc(var(--ok-toast-swipe)_*_-1)] motion-safe:data-[swipe-direction=right]:[--ok-toast-out-x:var(--ok-toast-swipe)] motion-safe:data-[swipe-direction=up]:[--ok-toast-out-y:calc(var(--ok-toast-swipe)_*_-1)] motion-safe:data-[swipe-direction=down]:[--ok-toast-out-y:var(--ok-toast-swipe)]",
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
    <ToastTitlePrimitive {...props} className={cn("m-0 font-medium text-pretty", className)} />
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
      className={cn("m-0 text-pretty text-muted-foreground", className)}
    />
  );
}

type ToastActionProps = Omit<React.ComponentProps<typeof ToastActionPrimitive>, "className"> & {
  className?: string;
  /** The Button look of the action. `default` is the solid one. */
  variant?: NonNullable<ButtonVariants["variant"]>;
  /** The Button size of the action, on the control ladder. `sm`, the one that fits a toast, by default. */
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
 * Closes the toast. With no children it is a ghost icon Button named from the page's language;
 * with children it is a quiet text Button, like Dismiss. Both are `sm` on the control ladder, the
 * height of the action beside them. With an `action`, that runs first, and a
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
        buttonVariants({ variant: "ghost", size: bare ? "icon-sm" : "sm" }),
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

// The tone of each type, in the vocabulary of the status recipe (lib/tone.ts). A toast that is
// loading, or a default one, has no tone: its icon is the quiet text color.
const TONES = {
  success: "success",
  info: "info",
  warning: "warning",
  error: "destructive",
} as const satisfies Partial<Record<ToastType, Tone>>;

// The icon of a type, in the tone's ink. A toast that is loading shows the library's spinner. A
// default toast has none unless `icons.default` gives it one. It says nothing a screen reader
// needs: the type is in the title's words, and an error is announced assertively. It is centered
// with the rest of the row, so it stays level with the words whether there is one line or two.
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
      <span className="ok-spinner [--ok-spinner-size:var(--ok-control-xl-icon)]" />
    ) : type === "default" ? null : (
      <Icon icon={ICONS[type]} className="size-(--ok-toast-icon)" />
    );
  const tone =
    type in TONES ? TONE[TONES[type as keyof typeof TONES]].ink : "text-muted-foreground";
  return content ? (
    <span
      data-slot="toast-icon"
      aria-hidden="true"
      className={cn("flex size-(--ok-toast-icon) shrink-0 items-center justify-center", tone)}
    >
      {content}
    </span>
  ) : null;
}

type ToasterProps = Omit<ToastRegionProps, "children"> & {
  /** Renders each toast yourself, instead of the library's look. */
  children?: ToastRegionProps["children"];
  /** A ghost icon Button on every toast that can be dismissed, after the actions. Off by default: swiping and Escape close it. */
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
      <div className="flex min-w-0 flex-1 flex-col gap-(--ok-space-stack-xs)">
        <ToastTitle />
        <ToastDescription />
      </div>
      {buttons ? (
        <div className="flex shrink-0 items-center gap-(--ok-space-stack-sm)">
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
