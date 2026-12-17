// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  animate,
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { useMorph } from "@/hooks/okui/use-morph";
import {
  nextFace,
  PausableTimer,
  resolveCountdown,
  resolveHold,
  resolveTime,
  RESULT_DEFAULT_MS,
  RESULT_UNDO_DEFAULT_MS,
  TIMEOUT_DEFAULT_MS,
  tooSoon,
  type ConfirmEvent,
  type ConfirmFace,
} from "@/lib/okui/confirm-button";
import { controlSize, type ControlSize } from "@/lib/okui/control";
import { toNumerals, type Numerals } from "@/lib/okui/digits";
import { feedbackSource, useFeedback, type FeedbackDetail } from "@/lib/okui/feedback";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { EASE_OUT } from "@/lib/okui/motion";
import { faceMotion, partMotion } from "@/lib/okui/morph";
import { cn } from "@/lib/utils";

type ConfirmButtonVariant = "default" | "secondary" | "ghost" | "destructive";
type ConfirmButtonSize = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
type ConfirmButtonTone = "default" | "destructive";
/** The face shown: at rest, asking, counting down, working, finished, or failed. */
type ConfirmButtonState = ConfirmFace;
/** Why the question closed: cancelled, Escape, a press outside, the focus left, time ran out, or yes. */
type ConfirmButtonReason =
  | "trigger"
  | "cancel"
  | "escape"
  | "outside"
  | "blur"
  | "timeout"
  | "confirm";
type ConfirmButtonHandler = () => void | PromiseLike<unknown>;

// What each size sets besides the Buttons: the height every face keeps and its text, both from the
// control bundle of the size, the corner of the pill, and the three component tokens the faces read:
// the side padding, the gap and the icon (`--ok-confirm-button-px`, `-gap`, `-icon`), each the size's
// own `--ok-control-<size>-*`. Written in full so Tailwind finds each class.
const BUNDLE: Record<ConfirmButtonSize, ControlSize> = {
  xs: "xs",
  sm: "sm",
  default: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
};
const sized = (size: ConfirmButtonSize, tokens: string) => {
  const { height, text } = controlSize(BUNDLE[size]);
  return `${height} ${text} ${tokens}`;
};
const SIZES: Record<ConfirmButtonSize, string> = {
  xs: sized(
    "xs",
    "[--ok-radius-self:var(--ok-radius-control-xs)] [--ok-confirm-button-px:var(--ok-control-xs-px)] [--ok-confirm-button-gap:var(--ok-control-xs-gap)] [--ok-confirm-button-icon:var(--ok-control-xs-icon)]",
  ),
  sm: sized(
    "sm",
    "[--ok-radius-self:var(--ok-radius-control-sm)] [--ok-confirm-button-px:var(--ok-control-sm-px)] [--ok-confirm-button-gap:var(--ok-control-sm-gap)] [--ok-confirm-button-icon:var(--ok-control-sm-icon)]",
  ),
  default: sized(
    "default",
    "[--ok-confirm-button-px:var(--ok-control-md-px)] [--ok-confirm-button-gap:var(--ok-control-md-gap)] [--ok-confirm-button-icon:var(--ok-control-md-icon)]",
  ),
  lg: sized(
    "lg",
    "[--ok-radius-self:var(--ok-radius-control-lg)] [--ok-confirm-button-px:var(--ok-control-lg-px)] [--ok-confirm-button-gap:var(--ok-control-lg-gap)] [--ok-confirm-button-icon:var(--ok-control-lg-icon)]",
  ),
  xl: sized(
    "xl",
    "[--ok-radius-self:var(--ok-radius-control-xl)] [--ok-confirm-button-px:var(--ok-control-xl-px)] [--ok-confirm-button-gap:var(--ok-control-xl-gap)] [--ok-confirm-button-icon:var(--ok-control-xl-icon)]",
  ),
  "2xl": sized(
    "2xl",
    "[--ok-radius-self:var(--ok-radius-control-2xl)] [--ok-confirm-button-px:var(--ok-control-2xl-px)] [--ok-confirm-button-gap:var(--ok-control-2xl-gap)] [--ok-confirm-button-icon:var(--ok-control-2xl-icon)]",
  ),
};

// The pill is one surface for every face. At rest it wears the look of the first button, which is
// then a bare button on top of it; once it asks, it turns into a quiet flat panel. Forced colors
// drop the fill, so the panel gets an outline there, which takes no space.
const REST: Record<ConfirmButtonVariant, string> = {
  default: "bg-primary",
  secondary: "bg-secondary",
  ghost: "bg-transparent",
  destructive: "bg-destructive/10",
};
const ASKING =
  "bg-foreground/8 forced-colors:outline-1 forced-colors:outline-solid forced-colors:-outline-offset-1";

// A Button that sits in the pill. At rest it only gives the text and the press; the focus ring is
// drawn inside it, since the pill clips whatever is outside.
const RING = "focus-visible:outline-offset-[calc(var(--ok-ring-width)*-1)]";
const BARE = `bg-transparent ${RING}`;
// A button in a panel: it fills the height the panel leaves, with a corner one step smaller than
// the pill's, so the two stay concentric.
const INNER = `h-auto rounded-[max(0px,calc(var(--ok-radius-self,var(--ok-radius-control))-0.125rem))] ${RING}`;

// The fill that a hold draws over Confirm: the solid form of what the button is beneath it.
const FILL: Record<ConfirmButtonTone, string> = {
  default: "bg-primary text-primary-foreground",
  destructive: "bg-destructive text-background",
};

// The bar that counts a timeout or a countdown down.
const BAR: Record<ConfirmButtonTone, string> = {
  default: "bg-muted-foreground/60",
  destructive: "bg-destructive/60",
};

// The pill grows and shrinks on the springs of the morph (lib/okui/morph.ts): under 300 ms, with no
// overshoot, and shrinking is a touch quicker than growing.
const SPRING_POP = { type: "spring", stiffness: 520, damping: 24, mass: 0.7 } as const;
const SPRING_DRAIN = { type: "spring", stiffness: 400, damping: 40, mass: 1 } as const;

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as { then?: unknown } | null)?.then === "function";

const textOf = (node: React.ReactNode): string | undefined =>
  typeof node === "string" ? node : typeof node === "number" ? String(node) : undefined;

const useLayoutEffectOnClient =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

// Motion loads on demand, after the first paint.
const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

type ConfirmButtonProps = Omit<React.ComponentProps<"div">, "children" | "onError"> & {
  /** The text of the first button. */
  label: React.ReactNode;
  /** An icon before the label of the first button. */
  icon?: React.ReactNode;
  /** The question the control turns into. Default: "Are you sure?" in the language of the page. */
  prompt?: React.ReactNode;
  /** The name of the Confirm button. */
  confirmLabel?: string;
  /** An icon before the label of the Confirm button. */
  confirmIcon?: React.ReactNode;
  /** The name of the Cancel button. */
  cancelLabel?: string;
  /** Shown beside the spinner while `onConfirm` runs. */
  pendingLabel?: string;
  /** The result when it worked. */
  doneLabel?: string;
  /** The result when it failed. */
  errorLabel?: string;
  /** The name of the button on the error that runs it again. */
  retryLabel?: string;
  /** The name of the Undo button on the result. It shows only with `onUndo`. */
  undoLabel?: string;
  /** Shown beside the spinner while `onUndo` runs. */
  undoingLabel?: string;
  /** The words before the seconds while a countdown runs. Default: "Starting in". */
  countdownLabel?: string;
  /** The digits of the seconds in a countdown. Default `latin`, as everywhere in OKUI. */
  numerals?: Numerals;
  /** The look of the first button. A `destructive` one also makes the question destructive. */
  variant?: ConfirmButtonVariant;
  /**
   * The color of the answer: `destructive` for an action that destroys something, `default` for an
   * important one that can be reversed. The first button follows `variant`; this follows it too
   * unless you say otherwise.
   */
  tone?: ConfirmButtonTone;
  size?: ConfirmButtonSize;
  /** Fills the width of its container, and the question shares that width. */
  fullWidth?: boolean;
  /** Holds the width of the question at all times, so nothing beside the control moves. */
  reserve?: boolean;
  /**
   * Confirm has to be held, with a fill that shows the time. `true` is one second; a number is that
   * many milliseconds. Holding Space or Enter on the focused button does the same.
   */
  holdToConfirm?: boolean | number;
  /**
   * Confirm starts a countdown instead of running the action, and Cancel or Escape can still stop
   * it. `true` is three seconds; a number is that many seconds. Confirm then reads "now".
   */
  countdown?: boolean | number;
  /** Milliseconds before an unanswered question, or an error, returns to rest. `0` or `false`: never. */
  timeout?: number | false;
  /** A bar under the question that counts the timeout down. */
  timeoutProgress?: boolean;
  /** Milliseconds the result stays. `0` skips the result and returns to rest. */
  resultTimeout?: number | false;
  /** A press outside the control cancels the question. Default true. */
  closeOnOutsidePress?: boolean;
  /** The focus leaving the control cancels the question. Default true. */
  closeOnBlur?: boolean;
  /** Controls whether the question is shown. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, details: { reason: ConfirmButtonReason }) => void;
  /** Shows this face whatever the control is doing, for a page that drives it. Pair with `onStateChange`. */
  state?: ConfirmButtonState;
  /** Called each time the face changes. */
  onStateChange?: (state: ConfirmButtonState) => void;
  /** Runs on Confirm. Return a promise to show the working face; a rejection shows the error. */
  onConfirm?: ConfirmButtonHandler;
  /** Adds Undo to the result. Return a promise to show a working face while it runs. */
  onUndo?: ConfirmButtonHandler;
  /** Called when the question is cancelled, however it was. */
  onCancel?: () => void;
  /** Called with what `onConfirm` or `onUndo` threw or rejected with. */
  onError?: (error: unknown) => void;
  disabled?: boolean;
  /** For the Confirm button: `false` leaves the mark off, a string replaces its sentence. */
  agentConfirm?: ButtonProps["agentConfirm"];
  /** What a screen reader hears when the question opens, in place of the built-in sentence. */
  announcement?: string;
};

function ConfirmButton({
  label,
  icon,
  prompt,
  confirmLabel,
  confirmIcon,
  cancelLabel,
  pendingLabel,
  doneLabel,
  errorLabel,
  retryLabel,
  undoLabel,
  undoingLabel,
  countdownLabel,
  numerals = "latin",
  variant = "default",
  tone,
  size = "default",
  fullWidth = false,
  reserve = false,
  holdToConfirm,
  countdown,
  timeout,
  timeoutProgress = false,
  resultTimeout,
  closeOnOutsidePress = true,
  closeOnBlur = true,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  state: stateProp,
  onStateChange,
  onConfirm,
  onUndo,
  onCancel,
  onError,
  disabled = false,
  agentConfirm,
  announcement,
  className,
  onKeyDown,
  onBlur,
  onFocus,
  onPointerEnter,
  onPointerLeave,
  ...props
}: ConfirmButtonProps) {
  const messages = useMessages();
  const emit = useFeedback();
  const reduced = useReducedMotion() ?? false;
  const id = React.useId();
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  const [timer] = React.useState(() => new PausableTimer());
  const [phase, setPhase] = React.useState<"idle" | "counting" | "pending" | "done" | "error">(
    "idle",
  );
  const [left, setLeft] = React.useState(0);
  const remaining = useMotionValue(1);
  const [openState, setOpenState] = React.useState(defaultOpen);
  const [hint, setHint] = React.useState("");
  const controlled = openProp !== undefined;
  const open = (controlled ? openProp : openState) && !disabled;
  const shown: ConfirmFace = phase !== "idle" ? phase : open ? "confirming" : "idle";
  const face: ConfirmFace = stateProp ?? shown;

  const answerTone: ConfirmButtonTone =
    tone ?? (variant === "destructive" ? "destructive" : "default");
  const holdMs = resolveHold(holdToConfirm);
  const countdownS = resolveCountdown(countdown);
  const timeoutMs = resolveTime(timeout, TIMEOUT_DEFAULT_MS);
  const resultMs = resolveTime(resultTimeout, onUndo ? RESULT_UNDO_DEFAULT_MS : RESULT_DEFAULT_MS);
  const digits = (n: number) => toNumerals(String(n), numerals);

  const text = {
    prompt: prompt ?? messages.confirmButtonPrompt,
    confirm: confirmLabel ?? messages.confirmButtonConfirm,
    cancel: cancelLabel ?? messages.confirmButtonCancel,
    pending: pendingLabel ?? messages.confirmButtonPending,
    done: doneLabel ?? messages.confirmButtonDone,
    error: errorLabel ?? messages.confirmButtonError,
    retry: retryLabel ?? messages.confirmButtonRetry,
    undo: undoLabel ?? messages.confirmButtonUndo,
    undoing: undoingLabel ?? messages.confirmButtonUndoing,
    countdown: countdownLabel ?? messages.confirmButtonCountdown,
  };

  // Everything a handler reads is kept in a ref, so a handler made on an earlier render never acts
  // on an earlier face, and a second press in the same tick sees the first.
  const live = React.useRef({
    face,
    open,
    controlled,
    onConfirm,
    onUndo,
    onCancel,
    onError,
    onOpenChange,
    hasUndo: Boolean(onUndo),
    resultMs,
    countdownS,
  });
  // Written after each commit, so a handler reads the face the screen shows.
  useLayoutEffectOnClient(() => {
    live.current = {
      face,
      open,
      controlled,
      onConfirm,
      onUndo,
      onCancel,
      onError,
      onOpenChange,
      hasUndo: Boolean(onUndo),
      resultMs,
      countdownS,
    };
  });
  const busy = React.useRef(false);
  const mounted = React.useRef(false);
  const openedAt = React.useRef(0);
  const last = React.useRef<"confirm" | "undo">("confirm");
  const [lastKind, setLastKind] = React.useState<"confirm" | "undo">("confirm");
  const source = React.useRef<FeedbackDetail["source"]>("pointer");
  const focusNext = React.useRef<"trigger" | "confirm" | "root" | "undo" | "retry" | null>(null);
  const hold = React.useRef<{ stop: () => void } | null>(null);
  const counter = React.useRef<{ stop: () => void } | null>(null);
  const fill = useMotionValue(0);

  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      timer.stop();
      counter.current?.stop();
      hold.current?.stop();
    };
  }, [timer]);

  // The face is reported once each time it changes.
  const reported = React.useRef(face);
  React.useEffect(() => {
    if (reported.current === face) return;
    reported.current = face;
    onStateChange?.(face);
  }, [face, onStateChange]);

  const focusWithin = () => {
    const root = rootRef.current;
    return Boolean(root && root.contains(document.activeElement));
  };

  const setOpen = (next: boolean, reason: ConfirmButtonReason) => {
    const state = live.current;
    if (state.open === next) return;
    if (!state.controlled) {
      state.open = next;
      setOpenState(next);
    }
    state.onOpenChange?.(next, { reason });
  };

  const go = (event: ConfirmEvent): ConfirmFace => {
    const from = live.current.face;
    const to = nextFace(from, event);
    return to === from ? from : to;
  };

  const openQuestion = (via: FeedbackDetail["source"]) => {
    if (disabled || go("open") === live.current.face) return;
    source.current = via;
    openedAt.current = Date.now();
    focusNext.current = "confirm";
    setHint("");
    emit("open", { source: via });
    setOpen(true, "trigger");
  };

  const cancel = (reason: Exclude<ConfirmButtonReason, "trigger" | "confirm">) => {
    const state = live.current;
    if (state.face === "error") {
      if (focusWithin()) focusNext.current = "trigger";
      setPhase("idle");
      return;
    }
    if (go("cancel") === state.face) return;
    hold.current?.stop();
    setHint(messages.confirmButtonCancelled);
    if (reason !== "outside" && reason !== "blur" && (reason === "escape" || focusWithin())) {
      focusNext.current = "trigger";
    }
    emit("close", { source: source.current });
    if (state.face === "counting") {
      // The countdown is over, so there is no question to close, only a face to leave.
      counter.current?.stop();
      setPhase("idle");
    } else {
      setOpen(false, reason);
    }
    state.onCancel?.();
  };

  const dismiss = () => {
    if (live.current.face !== "done" && live.current.face !== "error") return;
    if (focusWithin()) focusNext.current = "trigger";
    setPhase("idle");
  };

  const settle = (kind: "confirm" | "undo") => {
    busy.current = false;
    if (!mounted.current) return;
    const state = live.current;
    emit("success", { source: source.current });
    if (kind === "undo" || state.resultMs === 0) {
      if (focusWithin()) focusNext.current = "trigger";
      if (kind === "undo") setHint(messages.confirmButtonUndone);
      setPhase("idle");
      return;
    }
    if (focusWithin()) focusNext.current = state.hasUndo ? "undo" : "root";
    setPhase("done");
  };

  const fail = (error: unknown) => {
    busy.current = false;
    if (!mounted.current) return;
    live.current.onError?.(error);
    emit("error", { source: source.current });
    if (focusWithin()) focusNext.current = "retry";
    setPhase("error");
  };

  const run = (kind: "confirm" | "undo") => {
    const state = live.current;
    // The face decides, and so does a flag set at once: two presses in one tick run it once.
    if (busy.current) return;
    const event = state.face === "error" ? "retry" : kind === "confirm" ? "confirm" : "undo";
    if (go(event) === state.face) return;
    busy.current = true;
    last.current = kind;
    setLastKind(kind);
    counter.current?.stop();
    hold.current?.stop();
    focusNext.current = "root";
    setHint("");
    setPhase("pending");
    if (kind === "confirm") setOpen(false, "confirm");
    let out: unknown;
    try {
      out = (kind === "confirm" ? state.onConfirm : state.onUndo)?.();
    } catch (error) {
      return fail(error);
    }
    if (isThenable(out)) out.then(() => settle(kind), fail);
    else settle(kind);
  };

  // Retry runs the same thing again, the action or the undo that failed.
  const retry = () => run(last.current);

  // A yes starts the countdown when there is one, and otherwise runs the action.
  const submit = () => {
    const state = live.current;
    if (state.face !== "confirming" || state.countdownS === 0) return run("confirm");
    hold.current?.stop();
    // The face has no Confirm button, only Cancel, so the focus waits on the root, where Enter runs
    // the action at once and Escape stops it.
    focusNext.current = "root";
    setHint("");
    const total = state.countdownS;
    setLeft(total);
    remaining.set(1);
    setPhase("counting");
    setOpen(false, "confirm");
    // The ring and the seconds both read this one value, so they never drift apart.
    const off = remaining.on("change", (value) => setLeft(Math.max(1, Math.ceil(value * total))));
    const controls = animate(remaining, 0, {
      duration: total,
      ease: "linear",
      onComplete: () => {
        counter.current?.stop();
        run("confirm");
      },
    });
    counter.current = {
      stop: () => {
        off();
        controls.stop();
        counter.current = null;
      },
    };
  };

  // Time: an unanswered question goes back to rest, and so do a result and an error.
  React.useEffect(() => {
    if (face === "confirming") timer.start(timeoutMs, () => cancel("timeout"));
    else if (face === "done") timer.start(resultMs, dismiss);
    else if (face === "error") timer.start(timeoutMs, dismiss);
    else timer.stop();
    return () => timer.stop();
    // `cancel` and `dismiss` read their state from a ref.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [face, timeoutMs, resultMs, timer]);

  // A tab that is hidden holds the timer, since nobody can answer.
  React.useEffect(() => {
    const sync = () => {
      if (document.visibilityState === "hidden") timer.hold("hidden");
      else timer.release("hidden");
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [timer]);

  // The question closes on a press anywhere else.
  React.useEffect(() => {
    if (face !== "confirming" || !closeOnOutsidePress) return;
    const onDown = (event: PointerEvent) => {
      const root = rootRef.current;
      if (root && event.target instanceof Node && !root.contains(event.target)) cancel("outside");
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [face, closeOnOutsidePress]);

  // A control that turns disabled while it asks stops asking.
  React.useEffect(() => {
    if (disabled && (controlled ? openProp : openState)) setOpen(false, "cancel");
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled]);

  // Focus follows the morph, but only a morph that the person started or that took the focus
  // with it: a question closed by a press elsewhere leaves the focus where that press put it.
  useLayoutEffectOnClient(() => {
    if (face === "confirming") fill.set(0);
    const target = focusNext.current;
    focusNext.current = null;
    const root = rootRef.current;
    if (!root) return;
    // Only a question waits for a keyboard user's focus; a result and an error do not.
    if (face !== "confirming" || !root.contains(document.activeElement)) timer.release("focus");
    if (!target) return;
    // While one face leaves, the one that arrives is the last in the tree: the leaving one may still
    // hold a button of the same name, and focus given to it would be lost as it goes inert.
    const found = root.querySelectorAll<HTMLElement>(`[data-part="${target}"]`);
    const node = target === "root" ? root : found[found.length - 1];
    node?.focus({ preventScroll: true });
  }, [face]);

  // --- Hold to confirm -------------------------------------------------------------------------

  const beginHold = (via: FeedbackDetail["source"]) => {
    if (hold.current || live.current.face !== "confirming" || !holdMs) return;
    if (tooSoon(openedAt.current, Date.now())) return;
    source.current = via;
    setHint("");
    timer.hold("press");
    let done = false;
    const controls = animate(fill, 1, {
      duration: holdMs / 1000,
      ease: "linear",
      onComplete: () => {
        done = true;
        hold.current = null;
        timer.release("press");
        submit();
      },
    });
    hold.current = {
      stop: () => {
        if (done) return;
        controls.stop();
        hold.current = null;
        timer.release("press");
        animate(fill, 0, reduced ? { duration: 0 } : SPRING_DRAIN);
      },
    };
  };

  const endHold = () => {
    if (!hold.current) return;
    hold.current.stop();
    setHint(messages.confirmButtonHoldShort);
  };

  const confirmPress = (via: FeedbackDetail["source"]) => {
    if (tooSoon(openedAt.current, Date.now())) return;
    source.current = via;
    submit();
  };

  // --- What a screen reader hears --------------------------------------------------------------

  const promptText = textOf(text.prompt) ?? messages.confirmButtonPrompt;
  const spoken =
    face === "confirming"
      ? (announcement ??
        (holdMs ? messages.confirmButtonAskHold : messages.confirmButtonAsk)
          .replace("{prompt}", promptText)
          .replace("{confirm}", text.confirm))
      : face === "counting"
        ? messages.confirmButtonCounting
            .replace("{label}", text.countdown)
            .replace("{n}", digits(countdownS))
        : face === "pending"
          ? lastKind === "undo"
            ? text.undoing
            : text.pending
          : face === "done"
            ? onUndo
              ? `${text.done}. ${messages.confirmButtonUndoAvailable}`
              : text.done
            : face === "error"
              ? text.error
              : "";

  // --- Measuring the face that is shown --------------------------------------------------------

  const [reserved, setReserved] = React.useState<number>();
  const reserver = React.useRef<ResizeObserver | undefined>(undefined);
  React.useEffect(() => () => reserver.current?.disconnect(), []);

  // Follows the natural width of the face now shown, and remembers which way it moved, since the
  // pill grows on one spring and shrinks on another. The first reading is the width it already has.
  const { measure, size: dim, transition: morphTransition } = useMorph({ reduced });

  const measureSizer = React.useCallback((node: HTMLElement | null) => {
    if (!node) return;
    reserver.current?.disconnect();
    const read = () => setReserved(node.getBoundingClientRect().width);
    read();
    reserver.current = new ResizeObserver(read);
    reserver.current.observe(node);
  }, []);

  const question = (still: boolean) => (
    <Question
      size={size}
      still={still}
      id={`${id}-prompt`}
      hintId={`${id}-hold`}
      prompt={text.prompt}
      confirmLabel={text.confirm}
      cancelLabel={text.cancel}
      confirmIcon={confirmIcon}
      tone={answerTone}
      holdMs={holdMs}
      fullWidth={fullWidth}
      fill={fill}
      agentConfirm={agentConfirm}
      bar={timeoutProgress && !still && timeoutMs > 0 ? timeoutMs : 0}
      timer={timer}
      reduced={reduced}
      onCancel={() => cancel("cancel")}
      onPress={confirmPress}
      onHoldStart={beginHold}
      onHoldEnd={endHold}
      messages={messages}
    />
  );

  const counting = (still: boolean) => (
    <Counting
      size={size}
      still={still}
      id={`${id}-count`}
      label={text.countdown}
      seconds={still || phase !== "counting" ? countdownS : left}
      progress={remaining}
      format={digits}
      cancelLabel={text.cancel}
      tone={answerTone}
      fullWidth={fullWidth}
      reduced={reduced}
      onCancel={() => cancel("cancel")}
    />
  );

  const trigger = (
    <Part reduced={reduced} className={fullWidth ? "w-full" : undefined}>
      <Button
        data-part="trigger"
        variant={variant}
        size={size}
        fullWidth={fullWidth}
        disabled={disabled}
        className={BARE}
        // Only the final Confirm needs a person, not the button that asks.
        agentConfirm={false}
        onClick={(_event, details) => {
          openQuestion(feedbackSource(details.source) ?? "pointer");
        }}
      >
        {icon ? (
          <span data-icon="inline-start" className="inline-flex">
            {icon}
          </span>
        ) : null}
        {label}
      </Button>
    </Part>
  );

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      data-slot="confirm-button"
      data-face={face}
      data-tone={answerTone}
      data-size={size}
      data-variant={variant}
      aria-busy={face === "pending" || undefined}
      {...props}
      style={{ minWidth: reserve && !fullWidth ? reserved : undefined, ...props.style }}
      className={cn(
        "relative max-w-full align-middle outline-none",
        fullWidth ? "flex w-full" : "inline-flex",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const current = live.current.face;
        // Enter answers yes from anywhere in the question except a button of its own, so Cancel keeps
        // meaning Cancel. In a countdown it runs the action at once. A hold has to be held.
        if (
          event.key === "Enter" &&
          !event.repeat &&
          !(event.target instanceof HTMLButtonElement)
        ) {
          if (current === "counting") run("confirm");
          else if (current === "confirming" && !holdMs) confirmPress("keyboard");
          else return;
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        if (event.key !== "Escape") return;
        if (current === "confirming" || current === "counting") cancel("escape");
        else if (current === "done" || current === "error") dismiss();
        else return;
        event.stopPropagation();
      }}
      onBlur={(event) => {
        onBlur?.(event);
        const next = event.relatedTarget;
        if (next && next instanceof Node && !event.currentTarget.contains(next)) {
          timer.release("focus");
          if (closeOnBlur && live.current.face === "confirming") cancel("blur");
        }
      }}
      onFocus={(event) => {
        onFocus?.(event);
        // A keyboard user is reading or deciding, so the clock waits; a pointer user's focus does not.
        if (
          live.current.face === "confirming" &&
          event.target instanceof HTMLElement &&
          event.target.matches(":focus-visible")
        ) {
          timer.hold("focus");
        }
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType === "mouse") timer.hold("hover");
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (event.pointerType === "mouse") timer.release("hover");
      }}
    >
      <LazyMotion features={loadFeatures}>
        <MotionConfig reducedMotion="user">
          <m.div
            data-slot="confirm-button-surface"
            data-face={face}
            className={cn(
              "relative grid min-w-0 overflow-hidden rounded-[var(--ok-radius-self,var(--ok-radius-control))]",
              "transition-[background-color] duration-(--ok-dur-base) ease-(--ok-ease-out) motion-reduce:transition-none",
              SIZES[size],
              face === "idle" ? REST[variant] : ASKING,
              fullWidth && "w-full",
            )}
            initial={false}
            animate={fullWidth ? undefined : { width: dim.width ?? "auto" }}
            transition={morphTransition}
          >
            <AnimatePresence initial={false}>
              <Frame key={face} measure={measure} reduced={reduced} fullWidth={fullWidth}>
                {face === "idle" ? (
                  trigger
                ) : face === "confirming" ? (
                  question(false)
                ) : face === "counting" ? (
                  counting(false)
                ) : (
                  <Result
                    size={size}
                    face={face}
                    fullWidth={fullWidth}
                    reduced={reduced}
                    text={text}
                    hasUndo={Boolean(onUndo)}
                    undoing={lastKind === "undo"}
                    onUndo={() => {
                      source.current = "pointer";
                      run("undo");
                    }}
                    onRetry={() => {
                      source.current = "pointer";
                      retry();
                    }}
                  />
                )}
              </Frame>
            </AnimatePresence>
          </m.div>
        </MotionConfig>
      </LazyMotion>
      {reserve && !fullWidth ? (
        <div
          ref={measureSizer}
          aria-hidden="true"
          inert
          className={cn(
            "pointer-events-none invisible absolute start-0 top-0 grid w-max",
            SIZES[size],
          )}
        >
          <div className="col-start-1 row-start-1 flex">{question(true)}</div>
          {countdownS > 0 ? (
            <div className="col-start-1 row-start-1 flex">{counting(true)}</div>
          ) : null}
        </div>
      ) : null}
      <span
        data-slot="confirm-button-status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {hint || spoken}
      </span>
    </div>
  );
}

// One face, sitting against the start edge of the pill at its natural width. The one that leaves
// stays where it is and fades, and cannot be reached while it does. Its parts bring themselves in.
function Frame({
  children,
  measure,
  reduced,
  fullWidth,
}: {
  children: React.ReactNode;
  measure: (node: HTMLElement | null) => void;
  reduced: boolean;
  fullWidth: boolean;
}) {
  const present = useIsPresent();
  return (
    <m.div
      ref={measure}
      data-slot="confirm-button-face"
      inert={!present}
      className={cn(
        "relative col-start-1 row-start-1 inline-flex items-stretch justify-self-start whitespace-nowrap",
        fullWidth ? "w-full" : "w-max",
      )}
      // Under reduced motion the faces cross-fade, since the parts do not move or clear a blur.
      {...faceMotion({ reduced })}
    >
      {children}
    </m.div>
  );
}

// A part of a face. They arrive together right behind the face that leaves, each clearing a 2px
// blur, with no chain of delays.
function Part({
  reduced,
  className,
  children,
}: {
  reduced: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <m.span className={cn("inline-flex items-stretch", className)} {...partMotion({ reduced })}>
      {children}
    </m.span>
  );
}

// The line that runs down under a question or a countdown: one animation that waits when the
// timer is held and goes on when it is let go.
function Bar({ ms, timer, tone }: { ms: number; timer?: PausableTimer; tone: ConfirmButtonTone }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const node = ref.current;
    if (!node || !ms) return;
    const run = node.animate([{ width: "100%" }, { width: "0%" }], {
      duration: ms,
      easing: "linear",
      fill: "forwards",
    });
    if (timer?.paused) run.pause();
    const off = timer?.listen((paused) => (paused ? run.pause() : run.play()));
    return () => {
      off?.();
      run.cancel();
    };
  }, [ms, timer]);
  return (
    <span
      aria-hidden="true"
      data-slot="confirm-button-progress"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5"
    >
      <span ref={ref} className={cn("absolute inset-y-0 start-0 w-full", BAR[tone])} />
    </span>
  );
}

type QuestionProps = {
  size: ConfirmButtonSize;
  /** The copy that only measures the width: no bar, no hold handlers, nothing to act on. */
  still: boolean;
  id: string;
  hintId: string;
  prompt: React.ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  confirmIcon: React.ReactNode;
  tone: ConfirmButtonTone;
  holdMs: number;
  fullWidth: boolean;
  fill: MotionValue<number>;
  agentConfirm: ButtonProps["agentConfirm"];
  /** The length of the timeout when a bar shows it, else 0. */
  bar: number;
  timer: PausableTimer;
  reduced: boolean;
  onCancel: () => void;
  onPress: (via: FeedbackDetail["source"]) => void;
  onHoldStart: (via: FeedbackDetail["source"]) => void;
  onHoldEnd: () => void;
  messages: ReturnType<typeof useMessages>;
};

function Question({
  size,
  still,
  id,
  hintId,
  prompt,
  confirmLabel,
  cancelLabel,
  confirmIcon,
  tone,
  holdMs,
  fullWidth,
  fill,
  agentConfirm,
  bar,
  timer,
  reduced,
  onCancel,
  onPress,
  onHoldStart,
  onHoldEnd,
  messages,
}: QuestionProps) {
  const holding = holdMs > 0;
  const confirmContent = (
    <>
      {confirmIcon ? (
        <span data-icon="inline-start" className="inline-flex">
          {confirmIcon}
        </span>
      ) : null}
      {confirmLabel}
    </>
  );

  // Enter and Space start a hold and let go ends it. The key's own click is silenced, and so is
  // the auto-repeat of a held key, which would otherwise press again and again.
  const onKeyDown: React.KeyboardEventHandler<HTMLButtonElement> = (event) => {
    if (event.key !== " " && event.key !== "Enter") return;
    if (!holding && !event.repeat) return;
    event.preventDefault();
    if (holding && !event.repeat) onHoldStart("keyboard");
  };
  const onKeyUp: React.KeyboardEventHandler<HTMLButtonElement> = (event) => {
    if (!holding || (event.key !== " " && event.key !== "Enter")) return;
    event.preventDefault();
    onHoldEnd();
  };

  return (
    <div
      role="group"
      aria-labelledby={id}
      data-slot="confirm-button-question"
      className={cn(
        "relative flex flex-1 items-stretch gap-0.5 p-0.5 ok-text",
        "[--ok-spinner-size:var(--ok-confirm-button-icon)]",
        fullWidth && "w-full",
      )}
    >
      <Part
        reduced={reduced}
        className={cn("items-center px-(--ok-confirm-button-px)", fullWidth && "min-w-0 flex-1")}
      >
        <span
          id={id}
          data-slot="confirm-button-prompt"
          className={cn("font-medium text-foreground", fullWidth && "truncate")}
        >
          {prompt}
        </span>
      </Part>
      <Part reduced={reduced}>
        <Button
          data-part="cancel"
          variant="ghost"
          size={size}
          className={INNER}
          onClick={still ? undefined : onCancel}
          tabIndex={still ? -1 : undefined}
        >
          {cancelLabel}
        </Button>
      </Part>
      <Part reduced={reduced}>
        <Button
          data-part="confirm"
          variant={tone === "destructive" ? "destructive" : holding ? "secondary" : "default"}
          size={size}
          className={INNER}
          agentConfirm={agentConfirm}
          tabIndex={still ? -1 : undefined}
          aria-describedby={holding ? hintId : undefined}
          onKeyDown={still ? undefined : onKeyDown}
          onKeyUp={still ? undefined : onKeyUp}
          onPointerDown={
            holding && !still
              ? (event) => {
                  if (event.button !== 0) return;
                  // The hold keeps the pointer, so drifting off the button does not end it.
                  event.currentTarget.setPointerCapture?.(event.pointerId);
                  onHoldStart("pointer");
                }
              : undefined
          }
          onPointerUp={holding && !still ? onHoldEnd : undefined}
          onLostPointerCapture={holding && !still ? onHoldEnd : undefined}
          onPointerCancel={holding && !still ? onHoldEnd : undefined}
          onBlur={holding && !still ? onHoldEnd : undefined}
          onContextMenu={holding ? (event) => event.preventDefault() : undefined}
          onClick={
            still
              ? undefined
              : (_event, details) => {
                  const via = feedbackSource(details.source);
                  // A hold is the answer, so a plain click only counts when the person or the agent
                  // behind it has no way to hold: a screen reader's activation, or an agent's.
                  if (holding && details.source !== "virtual" && details.source !== "agent") return;
                  onPress(via ?? "pointer");
                }
          }
        >
          {confirmContent}
          {holding ? (
            <m.span
              aria-hidden="true"
              data-slot="confirm-button-fill"
              style={{ "--ok-fill": fill } as React.CSSProperties}
              className={cn(
                "pointer-events-none absolute inset-0 inline-flex items-center justify-center gap-[inherit] rounded-[inherit]",
                "[clip-path:inset(0_calc((1_-_var(--ok-fill))_*_100%)_0_0)] rtl:[clip-path:inset(0_0_0_calc((1_-_var(--ok-fill))_*_100%))]",
                FILL[tone],
              )}
            >
              {confirmContent}
            </m.span>
          ) : null}
        </Button>
      </Part>
      {holding ? (
        <span id={hintId} className="sr-only">
          {messages.confirmButtonHold}
        </span>
      ) : null}
      {bar ? <Bar ms={bar} timer={timer} tone={tone} /> : null}
    </div>
  );
}

// A ring that drains with the countdown. It reads the same value as the seconds beside it.
function Ring({ progress, tone }: { progress: MotionValue<number>; tone: ConfirmButtonTone }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="size-(--ok-confirm-button-icon) shrink-0 -rotate-90 rtl:rotate-90 rtl:-scale-x-100"
    >
      <circle cx="8" cy="8" r="6.25" strokeWidth="1.75" className="stroke-border" />
      <m.circle
        cx="8"
        cy="8"
        r="6.25"
        strokeWidth="1.75"
        strokeLinecap="round"
        style={{ pathLength: progress }}
        className={tone === "destructive" ? "stroke-destructive" : "stroke-foreground"}
      />
    </svg>
  );
}

// The face of a countdown: a ring that drains, the words and the seconds, which swap on tabular
// figures, and Cancel. There is no Confirm: the action runs when the ring is empty, or at once on
// Enter.
function Counting({
  size,
  still,
  id,
  label,
  seconds,
  progress,
  format,
  cancelLabel,
  tone,
  fullWidth,
  reduced,
  onCancel,
}: {
  size: ConfirmButtonSize;
  still: boolean;
  id: string;
  label: string;
  seconds: number;
  progress: MotionValue<number>;
  format: (n: number) => string;
  cancelLabel: string;
  tone: ConfirmButtonTone;
  fullWidth: boolean;
  reduced: boolean;
  onCancel: () => void;
}) {
  return (
    <div
      role="group"
      aria-labelledby={id}
      data-slot="confirm-button-countdown"
      className={cn(
        "relative flex flex-1 items-stretch gap-0.5 p-0.5 ok-text",
        fullWidth && "w-full",
      )}
    >
      <Part
        reduced={reduced}
        className={cn(
          "items-center gap-(--ok-confirm-button-gap) px-(--ok-confirm-button-px)",
          fullWidth && "min-w-0 flex-1",
        )}
      >
        <Ring progress={progress} tone={tone} />
        <span id={id} className={cn("font-medium text-foreground", fullWidth && "truncate")}>
          {label}
        </span>
        <span
          data-slot="confirm-button-seconds"
          className="relative -ms-1 inline-grid font-medium text-foreground tabular-nums"
        >
          <AnimatePresence initial={false} mode="popLayout">
            <m.span
              key={seconds}
              className="col-start-1 row-start-1 text-center"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(2px)" }}
              transition={{ duration: 0.15, ease: EASE_OUT }}
            >
              {format(seconds)}
            </m.span>
          </AnimatePresence>
        </span>
      </Part>
      <Part reduced={reduced}>
        <Button
          data-part="cancel"
          variant="ghost"
          size={size}
          className={INNER}
          onClick={still ? undefined : onCancel}
          tabIndex={still ? -1 : undefined}
        >
          {cancelLabel}
        </Button>
      </Part>
    </div>
  );
}

// A disc that pops in with a tick drawing across it, the moment the action lands.
function Check({ reduced }: { reduced: boolean }) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className="size-(--ok-confirm-button-icon) shrink-0"
    >
      <m.circle
        cx="9"
        cy="9"
        r="8"
        className="fill-foreground"
        style={{ transformOrigin: "9px 9px" }}
        initial={reduced ? false : { scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={SPRING_POP}
      />
      <m.path
        d="M5.6 9.3 7.8 11.4 12.4 6.7"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-background"
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.22, ease: EASE_OUT, delay: 0.06 }}
      />
    </svg>
  );
}

function Result({
  size,
  face,
  fullWidth,
  reduced,
  text,
  hasUndo,
  undoing,
  onUndo,
  onRetry,
}: {
  size: ConfirmButtonSize;
  face: "pending" | "done" | "error";
  fullWidth: boolean;
  reduced: boolean;
  text: Record<"pending" | "done" | "error" | "retry" | "undo" | "undoing", string>;
  hasUndo: boolean;
  undoing: boolean;
  onUndo: () => void;
  onRetry: () => void;
}) {
  const label = (children: React.ReactNode, className: string) => (
    <Part reduced={reduced} className={cn("items-center", fullWidth && "min-w-0 flex-1")}>
      <span className={cn("font-medium", fullWidth && "truncate", className)}>{children}</span>
    </Part>
  );
  return (
    <div
      data-slot="confirm-button-result"
      className={cn(
        "flex flex-1 items-stretch gap-(--ok-confirm-button-gap) p-0.5 ok-text",
        "[--ok-spinner-size:var(--ok-confirm-button-icon)] [&_svg]:size-(--ok-confirm-button-icon) [&_svg]:shrink-0",
        fullWidth && "w-full",
      )}
    >
      <Part reduced={reduced} className="items-center ps-(--ok-confirm-button-px)">
        {face === "pending" ? (
          <span aria-hidden="true" className="ok-spinner shrink-0" />
        ) : face === "done" ? (
          <Check reduced={reduced} />
        ) : (
          <Icon icon={AlertIcon} aria-hidden="true" className="text-destructive" />
        )}
      </Part>
      {face === "pending"
        ? label(
            undoing ? text.undoing : text.pending,
            "pe-(--ok-confirm-button-px) text-muted-foreground",
          )
        : face === "done"
          ? label(
              text.done,
              hasUndo ? "text-foreground" : "pe-(--ok-confirm-button-px) text-foreground",
            )
          : label(text.error, "text-destructive")}
      {face === "done" && hasUndo ? (
        <Part reduced={reduced}>
          <Button data-part="undo" variant="ghost" size={size} className={INNER} onClick={onUndo}>
            {text.undo}
          </Button>
        </Part>
      ) : null}
      {face === "error" ? (
        <Part reduced={reduced}>
          <Button
            data-part="retry"
            variant="secondary"
            size={size}
            className={INNER}
            onClick={onRetry}
          >
            {text.retry}
          </Button>
        </Part>
      ) : null}
    </div>
  );
}

export { ConfirmButton };
export type {
  ConfirmButtonHandler,
  ConfirmButtonProps,
  ConfirmButtonReason,
  ConfirmButtonSize,
  ConfirmButtonState,
  ConfirmButtonTone,
  ConfirmButtonVariant,
};
