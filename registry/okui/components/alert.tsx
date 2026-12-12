// SPDX-License-Identifier: Apache-2.0
"use client";

import { cva } from "class-variance-authority";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  useIsPresent,
  useReducedMotion,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { useFeedback, type FeedbackEvent } from "@/lib/okui/feedback";
import { AlertIcon as AlertGlyph } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { CloseIcon } from "@/lib/okui/icons/close";
import { CloseCircleIcon } from "@/lib/okui/icons/close-circle";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";
import { StickyNoteIcon } from "@/lib/okui/icons/sticky-note";
import { DURATION, EASE_OUT } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

type AlertTone = "neutral" | "info" | "success" | "warning" | "destructive";
type AlertVariant = "soft" | "outline" | "solid";
type AlertSize = "sm" | "default" | "lg";
type AlertLive = "assertive" | "polite" | "off";

// One tone is two colors: the status color, for the icon and the edge, and the color of what sits on
// it when it is a fill. The four statuses use the pairs of the theme, so a project's own theme
// changes them all. Neutral is the text color on the page color, with the strong border for an edge.
// Class names are written out in full: Tailwind finds classes by reading the source.
const TONE = {
  neutral:
    "[--ok-alert-wash:4%] [--ok-alert-tone:var(--foreground)] [--ok-alert-on:var(--background)] [--ok-alert-edge:var(--border-strong,var(--border))]",
  info: "[--ok-alert-wash:8%] [--ok-alert-tone:var(--info)] [--ok-alert-on:var(--info-foreground)] [--ok-alert-edge:var(--info)]",
  success:
    "[--ok-alert-wash:8%] [--ok-alert-tone:var(--success)] [--ok-alert-on:var(--success-foreground)] [--ok-alert-edge:var(--success)]",
  warning:
    "[--ok-alert-wash:8%] [--ok-alert-tone:var(--warning)] [--ok-alert-on:var(--warning-foreground)] [--ok-alert-edge:var(--warning)]",
  destructive:
    "[--ok-alert-wash:8%] [--ok-alert-tone:var(--danger)] [--ok-alert-on:var(--danger-foreground)] [--ok-alert-edge:var(--danger)]",
} as const satisfies Record<AlertTone, string>;

const ICONS = {
  neutral: StickyNoteIcon,
  info: InfoCircleIcon,
  success: CheckCircleIcon,
  warning: AlertGlyph,
  destructive: CloseCircleIcon,
} as const satisfies Record<AlertTone, unknown>;

// The padding, the space after the icon and the icon itself are tokens of the size, so every part
// reads the same numbers. The icon sits in a box one line high (`1lh`) and is centered in it, so it
// is level with the first line of text in Latin and in Arabic, whatever the line height is.
const alertVariants = cva(
  [
    "group/alert relative grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto_auto] items-start",
    "rounded-(--ok-radius-surface) border px-(--ok-alert-px) py-(--ok-alert-py) text-start ok-text",
    "text-(--ok-alert-fg) [--ok-alert-fg:var(--foreground)] [--ok-alert-muted:var(--muted-foreground)] [--ok-alert-icon-color:var(--ok-alert-tone)]",
    "transition-[background-color,border-color,color] duration-200 ease-(--ok-ease-out) motion-reduce:transition-none",
  ],
  {
    variants: {
      variant: {
        // A faint wash of the tone over the page, and a quieter edge of the same tone.
        soft: "border-[color-mix(in_oklab,var(--ok-alert-edge)_35%,transparent)] bg-[color-mix(in_oklab,var(--ok-alert-tone)_var(--ok-alert-wash),var(--background))]",
        // The page's own surface and the edge at full strength.
        outline: "border-(--ok-alert-edge) bg-background",
        // The tone as a fill, with its paired text color on it.
        solid:
          "border-(--ok-alert-tone) bg-(--ok-alert-tone) [--ok-alert-fg:var(--ok-alert-on)] [--ok-alert-muted:var(--ok-alert-on)] [--ok-alert-icon-color:var(--ok-alert-on)]",
      },
      size: {
        sm: "text-xs [--ok-alert-px:0.75rem] [--ok-alert-py:0.5rem] [--ok-alert-gap:0.5rem] [--ok-alert-icon:0.875rem]",
        default:
          "text-sm [--ok-alert-px:1rem] [--ok-alert-py:0.75rem] [--ok-alert-gap:0.75rem] [--ok-alert-icon:1rem]",
        lg: "text-base [--ok-alert-px:1.25rem] [--ok-alert-py:1rem] [--ok-alert-gap:0.875rem] [--ok-alert-icon:1.25rem]",
      },
    },
    defaultVariants: { variant: "soft", size: "default" },
  },
);

type OpenChangeDetails = { source: "close-button" };

type AlertContextValue = {
  tone: AlertTone;
  variant: AlertVariant;
  close: () => void;
};

const AlertContext = React.createContext<AlertContextValue | null>(null);

function useAlert(): AlertContextValue {
  const context = React.useContext(AlertContext);
  if (!context) throw new Error("An alert part must be used inside an Alert.");
  return context;
}

type AlertProps = Omit<React.ComponentProps<"div">, "className"> & {
  className?: string;
  /** The meaning, as color and a default icon: `neutral` (the default), `info`, `success`, `warning` or `destructive`. */
  tone?: AlertTone;
  /** `soft` is a wash of the tone, `outline` an edge on the page, `solid` a fill. */
  variant?: AlertVariant;
  /** Padding, text and icon: `sm`, `default` or `lg`. */
  size?: AlertSize;
  /** The icon of the tone by default. A node of your own replaces it, and `false` removes it. */
  icon?: React.ReactNode | false;
  /** `start` puts the icon level with the first line, `center` in the middle of the whole alert. */
  iconAlign?: "start" | "center";
  /** A close button at the inline-end. The alert collapses and its space closes. */
  dismissible?: boolean;
  /** Controls whether the alert is shown. Hiding it collapses the height and fades it out. */
  open?: boolean;
  /** Whether an uncontrolled alert starts shown. Defaults to `true`. */
  defaultOpen?: boolean;
  /** Called when the alert is shown or hidden by a close button. */
  onOpenChange?: (open: boolean, details: OpenChangeDetails) => void;
  /**
   * How a screen reader announces it. `assertive` is `role="alert"` and interrupts, `polite` is
   * `role="status"` and waits, `off` is no live region: for a message already on the page when it loads.
   * `destructive` is assertive and every other tone polite, unless this says otherwise.
   */
  live?: AlertLive;
  /** The tone said before the text, so it is not carried by color alone. `false` says nothing. */
  toneLabel?: string | false;
  /** The name of the close button. A built-in text in the page's language by default. */
  closeLabel?: string;
  /**
   * Answers with the sound of its tone once, when the alert appears: for one that arrives after
   * something a person did, like a failed save. It needs a `SoundProvider`, and a message that is
   * already on the page when it loads should leave this off. Default: false.
   */
  sound?: boolean;
};

// What an alert of each tone reports when it appears with `sound`.
const TONE_EVENT: Record<AlertTone, FeedbackEvent> = {
  neutral: "notify",
  info: "notify",
  success: "success",
  warning: "warning",
  destructive: "error",
};

const ROLE: Record<AlertLive, "alert" | "status" | undefined> = {
  assertive: "alert",
  polite: "status",
  off: undefined,
};

/**
 * A message that stays in the page until something changes: a state of a form, a notice about the
 * account, the result of a check. It has a tone, an icon, a title, a description and actions, and
 * can be closed. For something that appears after an action and goes away by itself use a Toast,
 * and for something a person must answer before they continue use a Dialog.
 *
 * It is a plain `div` and a live region only when it should be: `role="alert"` for a destructive
 * tone, `role="status"` for the others. The element is never replaced between renders, so a
 * rerender with the same text is not announced again.
 */
function Alert({
  className,
  tone = "neutral",
  variant = "soft",
  size = "default",
  icon,
  iconAlign = "start",
  dismissible = false,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  live,
  toneLabel,
  closeLabel,
  sound = false,
  children,
  ref,
  ...props
}: AlertProps) {
  const messages = useMessages();
  const emit = useFeedback();
  const announced = React.useRef(false);
  React.useEffect(() => {
    if (!sound || announced.current) return;
    announced.current = true;
    emit(TONE_EVENT[tone], { source: "system" });
  }, [sound, tone, emit]);
  const reduced = useReducedMotion() ?? false;
  const controlled = openProp !== undefined;
  const [inner, setInner] = React.useState(defaultOpen);
  const open = controlled ? openProp : inner;

  const close = React.useCallback(() => {
    if (!controlled) setInner(false);
    onOpenChange?.(false, { source: "close-button" });
    emit("dismiss", { source: "pointer" });
  }, [controlled, onOpenChange, emit]);

  const context = React.useMemo<AlertContextValue>(
    () => ({ tone, variant, close }),
    [tone, variant, close],
  );

  const mode: AlertLive = live ?? (tone === "destructive" ? "assertive" : "polite");
  const names: Record<AlertTone, string | undefined> = {
    neutral: undefined,
    info: messages.alertInfo,
    success: messages.alertSuccess,
    warning: messages.alertWarning,
    destructive: messages.alertDestructive,
  };
  const label = toneLabel === false ? undefined : (toneLabel ?? names[tone]);
  // Animation needs the alert to be able to leave. A plain alert is the element alone.
  const animated = dismissible || controlled;

  const surface = (
    <AlertSurface
      data-slot="alert"
      data-tone={tone}
      data-variant={variant}
      data-size={size}
      data-icon-align={iconAlign}
      role={ROLE[mode]}
      className={cn(alertVariants({ variant, size }), TONE[tone], className)}
      ref={ref}
      {...props}
    >
      {label ? <span className="sr-only">{label}:</span> : null}
      {icon === false ? null : <AlertIcon>{icon}</AlertIcon>}
      {children}
      {dismissible ? <AlertClose aria-label={closeLabel} /> : null}
    </AlertSurface>
  );

  return (
    <AlertContext.Provider value={context}>
      {animated ? (
        <LazyMotion features={domAnimation}>
          <MotionConfig reducedMotion="user">
            <AnimatePresence initial={false}>
              {open ? (
                <AlertFrame key="alert" reduced={reduced}>
                  {surface}
                </AlertFrame>
              ) : null}
            </AnimatePresence>
          </MotionConfig>
        </LazyMotion>
      ) : open ? (
        surface
      ) : null}
    </AlertContext.Provider>
  );
}

// What leaves is not read again: it is hidden from assistive technology as soon as it starts to go.
function AlertSurface({ ref, ...props }: React.ComponentProps<"div">) {
  const present = useIsPresent();
  return <div aria-hidden={present ? undefined : true} ref={ref} {...props} />;
}

// The frame is what moves: its height goes to zero so the content below closes the gap, with a fade.
// Under reduced motion it is the fade alone. It clips while it moves, and the alert has room inside
// it for every focus ring, so it clips nothing at rest.
function AlertFrame({ reduced, children }: { reduced: boolean; children: React.ReactNode }) {
  const gone = reduced ? { opacity: 0 } : { opacity: 0, height: 0 };
  const shown = reduced ? { opacity: 1 } : { opacity: 1, height: "auto" };
  return (
    <m.div
      data-slot="alert-frame"
      className="overflow-hidden"
      initial={gone}
      animate={{
        ...shown,
        transition: { duration: reduced ? DURATION.swapIn : DURATION.menu, ease: EASE_OUT },
      }}
      exit={{
        ...gone,
        transition: { duration: reduced ? DURATION.swapOut : DURATION.menu, ease: EASE_OUT },
      }}
    >
      {children}
    </m.div>
  );
}

type AlertIconProps = Omit<React.ComponentProps<"span">, "className"> & {
  className?: string;
};

/**
 * The icon box, one line high at the inline-start. With no children it shows the icon of the tone.
 * Alert puts it there for you; use it yourself with `icon={false}` to place it among your own parts.
 */
function AlertIcon({ className, children, ...props }: AlertIconProps) {
  const { tone } = useAlert();
  return (
    <span
      data-slot="alert-icon"
      aria-hidden="true"
      className={cn(
        "col-start-1 row-start-1 me-(--ok-alert-gap) flex h-[1lh] shrink-0 items-center justify-center text-(--ok-alert-icon-color)",
        "[&_svg]:size-(--ok-alert-icon) [&_svg]:shrink-0",
        "group-data-[icon-align=center]/alert:row-span-3 group-data-[icon-align=center]/alert:h-auto group-data-[icon-align=center]/alert:self-center",
        className,
      )}
      {...props}
    >
      {children ?? <Icon icon={ICONS[tone]} />}
    </span>
  );
}

type AlertTitleProps = React.ComponentProps<"div"> & {
  /** A heading level, when the title is the heading of a section. A `div` otherwise. */
  as?: "h2" | "h3" | "h4";
};

/** The headline. A `div` unless `as` makes it a heading, so the page's outline stays yours. */
function AlertTitle({ className, as, ...props }: AlertTitleProps) {
  const Tag: "div" | NonNullable<AlertTitleProps["as"]> = as ?? "div";
  return (
    <Tag
      data-slot="alert-title"
      className={cn("col-start-2 min-w-0 font-medium", className)}
      {...(props as React.ComponentProps<"div">)}
    />
  );
}

/** The details. Paragraphs, links and lists keep the look of the alert. */
function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 min-w-0 text-(--ok-alert-muted) [[data-slot=alert-title]+&]:mt-0.5",
        "[&_p+p]:mt-2 [&_a]:underline [&_a]:underline-offset-2",
        "[&_ul]:mt-1.5 [&_ul]:list-outside [&_ul]:list-disc [&_ul]:ps-5 [&_ul]:space-y-0.5",
        "[&_ol]:mt-1.5 [&_ol]:list-outside [&_ol]:list-decimal [&_ol]:ps-5 [&_ol]:space-y-0.5",
        className,
      )}
      {...props}
    />
  );
}

type AlertActionsProps = React.ComponentProps<"div"> & {
  /** `below` puts the row under the text, `end` at the inline-end beside it. */
  placement?: "below" | "end";
  /** `horizontal` is a row that wraps, `vertical` a column of full-width buttons. */
  orientation?: "horizontal" | "vertical";
};

/** The row of actions. Put `AlertAction` buttons in it, or any `Button`. */
function AlertActions({
  className,
  placement = "below",
  orientation = "horizontal",
  ...props
}: AlertActionsProps) {
  return (
    <div
      data-slot="alert-actions"
      data-placement={placement}
      data-orientation={orientation}
      className={cn(
        "flex gap-2",
        orientation === "vertical" ? "flex-col items-stretch" : "flex-row flex-wrap items-center",
        placement === "end"
          ? "col-start-3 row-span-3 row-start-1 ms-(--ok-alert-gap) self-center"
          : "col-start-2 mt-3",
        className,
      )}
      {...props}
    />
  );
}

type AlertActionProps = ButtonProps;

/**
 * A Button for an alert: small, and outlined so it reads on a wash, an edge and a fill alike.
 * A link is `render={<a href="…" />}`. It is a Button in everything else, so a destructive action
 * carries `data-agent-confirm`, and every Button prop and variant works.
 */
function AlertAction({ variant = "outline", size = "sm", ...props }: AlertActionProps) {
  return <Button variant={variant} size={size} {...props} />;
}

type AlertCloseProps = ButtonProps;

/**
 * Closes the alert. With no children it is a small icon button at the inline-end, named from the
 * page's language; with children it is a text button, for a row of actions.
 */
function AlertClose({
  className,
  children,
  onClick,
  "aria-label": ariaLabel,
  ...props
}: AlertCloseProps) {
  const { close } = useAlert();
  const messages = useMessages();
  const bare = children === undefined || children === null;
  return (
    <Button
      type="button"
      variant="ghost"
      size={bare ? "icon-xs" : "sm"}
      aria-label={bare ? (ariaLabel ?? messages.alertClose) : ariaLabel}
      className={cn(
        bare && "col-start-4 row-start-1 ms-2 -me-1 -mt-0.5 self-start",
        // On a fill, the button takes the color of the text on it and tints with it.
        "group-data-[variant=solid]/alert:text-(--ok-alert-on) group-data-[variant=solid]/alert:hover:bg-[color-mix(in_oklab,var(--ok-alert-on)_18%,transparent)] group-data-[variant=solid]/alert:hover:text-(--ok-alert-on)",
        className,
      )}
      {...props}
      onClick={(event, details) => {
        onClick?.(event, details);
        if (!event.defaultPrevented) close();
      }}
    >
      {bare ? <Icon icon={CloseIcon} /> : children}
    </Button>
  );
}

export {
  Alert,
  AlertAction,
  AlertActions,
  AlertClose,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  alertVariants,
  useAlert,
};
export type {
  AlertActionProps,
  AlertActionsProps,
  AlertCloseProps,
  AlertIconProps,
  AlertLive,
  AlertProps,
  AlertSize,
  AlertTitleProps,
  AlertTone,
  AlertVariant,
};
