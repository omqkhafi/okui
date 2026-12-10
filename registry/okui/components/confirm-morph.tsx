// SPDX-License-Identifier: Apache-2.0
"use client";

import { Alert02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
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
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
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
} from "@/lib/okui/confirm-morph";
import { toNumerals, type Numerals } from "@/lib/okui/digits";
import { feedbackSource, useFeedback, type FeedbackDetail } from "@/lib/okui/feedback";
import { DURATION, EASE_OUT } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

type ConfirmMorphVariant = "default" | "outline" | "secondary" | "ghost" | "destructive";
type ConfirmMorphSize = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
type ConfirmMorphTone = "default" | "destructive";
/** The face shown: at rest, asking, counting down, working, finished, or failed. */
type ConfirmMorphState = ConfirmFace;
/** Why the question closed: cancelled, Escape, a press outside, the focus left, time ran out, or yes. */
type ConfirmMorphReason =
  | "trigger"
  | "cancel"
  | "escape"
  | "outside"
  | "blur"
  | "timeout"
  | "confirm";
type ConfirmMorphHandler = () => void | PromiseLike<unknown>;

// What each size sets besides the Buttons: the height every face keeps, the corner of the pill,
// the text, and the icon.
const SIZES: Record<ConfirmMorphSize, string> = {
  xs: "h-(--ok-control-xs) [--ok-radius-self:var(--ok-radius-control-xs)] text-xs [--ok-face-icon:0.75rem]",
  sm: "h-(--ok-control-sm) [--ok-radius-self:var(--ok-radius-control-sm)] text-[0.8rem] [--ok-face-icon:0.875rem]",
  default: "h-(--ok-control-md) text-sm [--ok-face-icon:1rem]",
  lg: "h-(--ok-control-lg) [--ok-radius-self:var(--ok-radius-control-lg)] text-sm [--ok-face-icon:1rem]",
  xl: "h-(--ok-control-xl) [--ok-radius-self:var(--ok-radius-control-xl)] text-base [--ok-face-icon:1.125rem]",
  "2xl":
    "h-(--ok-control-2xl) [--ok-radius-self:var(--ok-radius-control-2xl)] text-lg [--ok-face-icon:1.25rem]",
};

// The pill is one surface for every face. At rest it wears the look of the first button, which is
// then a bare button on top of it; once it asks, it turns into a quiet panel with an edge.
const REST: Record<ConfirmMorphVariant, string> = {
  default: "bg-primary",
  outline: "bg-background shadow-[inset_0_0_0_1px_var(--border-strong,var(--border))]",
  secondary: "bg-secondary",
  ghost: "bg-transparent",
  destructive: "bg-destructive/10",
};
const ASKING: Record<FieldVariant, string> = {
  outline: "bg-muted/60 shadow-[inset_0_0_0_1px_var(--border-strong,var(--border))]",
  soft: "bg-foreground/8",
  bare: "bg-transparent",
};

// A Button that sits in the pill. At rest it only gives the text and the press; the focus ring is
// drawn inside it, since the pill clips whatever is outside.
const RING = "focus-visible:outline-offset-[calc(var(--ok-ring-width)*-1)]";
const BARE = `border-transparent bg-transparent ${RING}`;
// A button in a panel: it fills the height the panel leaves, with a corner one step smaller than
// the pill's, so the two stay concentric.
const INNER = `h-auto rounded-[max(0px,calc(var(--ok-radius-self,var(--ok-radius-control))-0.125rem))] ${RING}`;

// The fill that a hold draws over Confirm: the solid form of what the button is beneath it.
const FILL: Record<ConfirmMorphTone, string> = {
  default: "bg-primary text-primary-foreground",
  destructive: "bg-destructive text-background",
};

// The bar that counts a timeout or a countdown down.
const BAR: Record<ConfirmMorphTone, string> = {
  default: "bg-muted-foreground/60",
  destructive: "bg-destructive/60",
};

// The pill grows on a spring with a little life in it, and shrinks on one that settles.
const SPRING_GROW = { type: "spring", stiffness: 420, damping: 30, mass: 0.9 } as const;
const SPRING_SHRINK = { type: "spring", stiffness: 360, damping: 42, mass: 1 } as const;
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

type ConfirmMorphProps = Omit<React.ComponentProps<"div">, "children" | "onError"> & {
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
  variant?: ConfirmMorphVariant;
  /**
   * The look of the panel the question turns into: `outline` (an edge and a light fill), `soft`
   * (a fill with no edge) or `bare` (no box). Default: the page's field look, else `outline`.
   */
  surface?: FieldVariant;
  /**
   * The color of the answer: `destructive` for an action that destroys something, `default` for an
   * important one that can be reversed. The first button follows `variant`; this follows it too
   * unless you say otherwise.
   */
  tone?: ConfirmMorphTone;
  size?: ConfirmMorphSize;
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
  onOpenChange?: (open: boolean, details: { reason: ConfirmMorphReason }) => void;
  /** Shows this face whatever the control is doing, for a page that drives it. Pair with `onStateChange`. */
  state?: ConfirmMorphState;
  /** Called each time the face changes. */
  onStateChange?: (state: ConfirmMorphState) => void;
  /** Runs on Confirm. Return a promise to show the working face; a rejection shows the error. */
  onConfirm?: ConfirmMorphHandler;
  /** Adds Undo to the result. Return a promise to show a working face while it runs. */
  onUndo?: ConfirmMorphHandler;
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

function ConfirmMorph({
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
  surface: ownSurface,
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
}: ConfirmMorphProps) {
  const messages = useMessages();
  const { variant: surface } = useFieldLook({ variant: ownSurface });
  const emit = useFeedback();
  const reduced = useReducedMotion() ?? false;
  const id = React.useId();
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  const [timer] = React.useState(() => new PausableTimer());
  const [clock] = React.useState(() => new PausableTimer());
  const [phase, setPhase] = React.useState<"idle" | "counting" | "pending" | "done" | "error">(
    "idle",
  );
  const [left, setLeft] = React.useState(0);
  const [openState, setOpenState] = React.useState(defaultOpen);
  const [hint, setHint] = React.useState("");
  const controlled = openProp !== undefined;
  const open = (controlled ? openProp : openState) && !disabled;
  const shown: ConfirmFace = phase !== "idle" ? phase : open ? "confirming" : "idle";
  const face: ConfirmFace = stateProp ?? shown;

  const answerTone: ConfirmMorphTone =
    tone ?? (variant === "destructive" ? "destructive" : "default");
  const holdMs = resolveHold(holdToConfirm);
  const countdownS = resolveCountdown(countdown);
  const timeoutMs = resolveTime(timeout, TIMEOUT_DEFAULT_MS);
  const resultMs = resolveTime(resultTimeout, onUndo ? RESULT_UNDO_DEFAULT_MS : RESULT_DEFAULT_MS);
  const digits = (n: number) => toNumerals(String(n), numerals);

  const text = {
    prompt: prompt ?? messages.confirmMorphPrompt,
    confirm: confirmLabel ?? messages.confirmMorphConfirm,
    cancel: cancelLabel ?? messages.confirmMorphCancel,
    pending: pendingLabel ?? messages.confirmMorphPending,
    done: doneLabel ?? messages.confirmMorphDone,
    error: errorLabel ?? messages.confirmMorphError,
    retry: retryLabel ?? messages.confirmMorphRetry,
    undo: undoLabel ?? messages.confirmMorphUndo,
    undoing: undoingLabel ?? messages.confirmMorphUndoing,
    countdown: countdownLabel ?? messages.confirmMorphCountdown,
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
  const fill = useMotionValue(0);

  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      timer.stop();
      clock.stop();
      hold.current?.stop();
    };
  }, [timer, clock]);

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

  const setOpen = (next: boolean, reason: ConfirmMorphReason) => {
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

  const cancel = (reason: Exclude<ConfirmMorphReason, "trigger" | "confirm">) => {
    const state = live.current;
    if (state.face === "error") {
      if (focusWithin()) focusNext.current = "trigger";
      setPhase("idle");
      return;
    }
    if (go("cancel") === state.face) return;
    hold.current?.stop();
    setHint("");
    if (reason !== "outside" && reason !== "blur" && (reason === "escape" || focusWithin())) {
      focusNext.current = "trigger";
    }
    emit("close", { source: source.current });
    if (state.face === "counting") {
      // The countdown is over, so there is no question to close, only a face to leave.
      clock.stop();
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
    clock.stop();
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
    openedAt.current = Date.now();
    focusNext.current = "confirm";
    setHint("");
    setLeft(state.countdownS);
    setPhase("counting");
    setOpen(false, "confirm");
    const tick = (n: number) =>
      clock.start(1000, () => {
        if (n <= 1) return run("confirm");
        setLeft(n - 1);
        tick(n - 1);
      });
    tick(state.countdownS);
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
    setHint(messages.confirmMorphHoldShort);
  };

  const confirmPress = (via: FeedbackDetail["source"]) => {
    if (tooSoon(openedAt.current, Date.now())) return;
    source.current = via;
    submit();
  };

  // --- What a screen reader hears --------------------------------------------------------------

  const promptText = textOf(text.prompt) ?? messages.confirmMorphPrompt;
  const spoken =
    face === "confirming"
      ? (announcement ??
        (holdMs ? messages.confirmMorphAskHold : messages.confirmMorphAsk)
          .replace("{prompt}", promptText)
          .replace("{confirm}", text.confirm))
      : face === "counting"
        ? messages.confirmMorphCounting
            .replace("{label}", text.countdown)
            .replace("{n}", digits(countdownS))
        : face === "pending"
          ? lastKind === "undo"
            ? text.undoing
            : text.pending
          : face === "done"
            ? onUndo
              ? `${text.done}. ${messages.confirmMorphUndoAvailable}`
              : text.done
            : face === "error"
              ? text.error
              : "";

  // --- Measuring the face that is shown --------------------------------------------------------

  const [dim, setDim] = React.useState<{ width?: number; grow: boolean }>({ grow: true });
  const [reserved, setReserved] = React.useState<number>();
  const observer = React.useRef<ResizeObserver | undefined>(undefined);
  const reserver = React.useRef<ResizeObserver | undefined>(undefined);
  React.useEffect(
    () => () => {
      observer.current?.disconnect();
      reserver.current?.disconnect();
    },
    [],
  );

  // Follows the natural width of the face now shown, and remembers which way it moved, since the
  // pill grows on one spring and shrinks on another. The first reading is the width it already has.
  const measure = React.useCallback((node: HTMLElement | null) => {
    if (!node) return;
    observer.current?.disconnect();
    const read = () => {
      const width = node.getBoundingClientRect().width;
      setDim((before) => ({ width, grow: before.width === undefined || width >= before.width }));
    };
    read();
    observer.current = new ResizeObserver(read);
    observer.current.observe(node);
  }, []);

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
      total={countdownS}
      format={digits}
      confirmLabel={text.confirm}
      cancelLabel={text.cancel}
      confirmIcon={confirmIcon}
      tone={answerTone}
      fullWidth={fullWidth}
      agentConfirm={agentConfirm}
      reduced={reduced}
      onCancel={() => cancel("cancel")}
      onPress={confirmPress}
    />
  );

  const trigger = (
    <Part index={0} reduced={reduced} className={fullWidth ? "w-full" : undefined}>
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
      data-slot="confirm-morph"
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
        if (event.defaultPrevented || event.key !== "Escape") return;
        const current = live.current.face;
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
            data-slot="confirm-morph-surface"
            data-face={face}
            className={cn(
              "relative grid min-w-0 overflow-hidden rounded-[var(--ok-radius-self,var(--ok-radius-control))]",
              "transition-[background-color,box-shadow] duration-200 ease-out motion-reduce:transition-none",
              SIZES[size],
              face === "idle" ? REST[variant] : ASKING[surface],
              fullWidth && "w-full",
            )}
            initial={false}
            animate={fullWidth ? undefined : { width: dim.width ?? "auto" }}
            transition={reduced ? { duration: 0 } : dim.grow ? SPRING_GROW : SPRING_SHRINK}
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
                    onCancel={() => cancel("cancel")}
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
        data-slot="confirm-morph-status"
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
      data-slot="confirm-morph-face"
      inert={!present}
      className={cn(
        "relative col-start-1 row-start-1 inline-flex items-stretch justify-self-start whitespace-nowrap",
        fullWidth ? "w-full" : "w-max",
      )}
      // Under reduced motion the faces cross-fade, since the parts do not move or clear a blur.
      initial={reduced ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reduced ? 0.12 : DURATION.swapOut } }}
      transition={{ duration: reduced ? 0.12 : 0, ease: EASE_OUT }}
    >
      {children}
    </m.div>
  );
}

// A part of a face. They arrive in reading order, each clearing a small blur as it comes in.
function Part({
  index,
  reduced,
  className,
  children,
}: {
  index: number;
  reduced: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <m.span
      className={cn("inline-flex items-stretch", className)}
      initial={reduced ? false : { opacity: 0, filter: "blur(3px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: DURATION.swapIn + 0.06, ease: EASE_OUT, delay: 0.05 + index * 0.05 }}
    >
      {children}
    </m.span>
  );
}

// The line that runs down under a question or a countdown: one animation that waits when the
// timer is held and goes on when it is let go.
function Bar({ ms, timer, tone }: { ms: number; timer?: PausableTimer; tone: ConfirmMorphTone }) {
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
      data-slot="confirm-morph-progress"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5"
    >
      <span ref={ref} className={cn("absolute inset-y-0 start-0 w-full", BAR[tone])} />
    </span>
  );
}

type QuestionProps = {
  size: ConfirmMorphSize;
  /** The copy that only measures the width: no bar, no hold handlers, nothing to act on. */
  still: boolean;
  id: string;
  hintId: string;
  prompt: React.ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  confirmIcon: React.ReactNode;
  tone: ConfirmMorphTone;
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
      data-slot="confirm-morph-question"
      className={cn(
        "relative flex flex-1 items-stretch gap-0.5 p-0.5 ok-text",
        "[--ok-spinner-size:var(--ok-face-icon)]",
        fullWidth && "w-full",
      )}
    >
      <Part
        index={0}
        reduced={reduced}
        className={cn("items-center px-2.5", fullWidth && "min-w-0 flex-1")}
      >
        <span
          id={id}
          data-slot="confirm-morph-prompt"
          className={cn("font-medium text-foreground", fullWidth && "truncate")}
        >
          {prompt}
        </span>
      </Part>
      <Part index={1} reduced={reduced}>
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
      <Part index={2} reduced={reduced}>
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
                  if (event.button === 0) onHoldStart("pointer");
                }
              : undefined
          }
          onPointerUp={holding && !still ? onHoldEnd : undefined}
          onPointerLeave={holding && !still ? onHoldEnd : undefined}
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
              data-slot="confirm-morph-fill"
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
          {messages.confirmMorphHold}
        </span>
      ) : null}
      {bar ? <Bar ms={bar} timer={timer} tone={tone} /> : null}
    </div>
  );
}

// The face of a countdown: the words and the seconds, which swap on tabular figures, Cancel to stop
// it, and Confirm, which runs the action now. A bar under them runs down with the time.
function Counting({
  size,
  still,
  id,
  label,
  seconds,
  total,
  format,
  confirmLabel,
  cancelLabel,
  confirmIcon,
  tone,
  fullWidth,
  agentConfirm,
  reduced,
  onCancel,
  onPress,
}: {
  size: ConfirmMorphSize;
  still: boolean;
  id: string;
  label: string;
  seconds: number;
  total: number;
  format: (n: number) => string;
  confirmLabel: string;
  cancelLabel: string;
  confirmIcon: React.ReactNode;
  tone: ConfirmMorphTone;
  fullWidth: boolean;
  agentConfirm: ButtonProps["agentConfirm"];
  reduced: boolean;
  onCancel: () => void;
  onPress: (via: FeedbackDetail["source"]) => void;
}) {
  return (
    <div
      role="group"
      aria-labelledby={id}
      data-slot="confirm-morph-countdown"
      className={cn(
        "relative flex flex-1 items-stretch gap-0.5 p-0.5 ok-text",
        fullWidth && "w-full",
      )}
    >
      <Part
        index={0}
        reduced={reduced}
        className={cn("items-center gap-1.5 px-2.5", fullWidth && "min-w-0 flex-1")}
      >
        <span id={id} className={cn("font-medium text-foreground", fullWidth && "truncate")}>
          {label}
        </span>
        <span
          data-slot="confirm-morph-seconds"
          className="relative inline-grid font-medium text-foreground tabular-nums"
        >
          <AnimatePresence initial={false} mode="popLayout">
            <m.span
              key={seconds}
              className="col-start-1 row-start-1 text-center"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: "60%", filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: "-60%", filter: "blur(2px)", transition: { duration: 0.14 } }
              }
              transition={{ duration: reduced ? 0.12 : 0.22, ease: EASE_OUT }}
            >
              {format(seconds)}
            </m.span>
          </AnimatePresence>
        </span>
      </Part>
      <Part index={1} reduced={reduced}>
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
      <Part index={2} reduced={reduced}>
        <Button
          data-part="confirm"
          variant={tone === "destructive" ? "destructive" : "default"}
          size={size}
          className={INNER}
          agentConfirm={agentConfirm}
          tabIndex={still ? -1 : undefined}
          onKeyDown={(event) => {
            if (event.repeat && (event.key === " " || event.key === "Enter"))
              event.preventDefault();
          }}
          onClick={
            still
              ? undefined
              : (_event, details) => onPress(feedbackSource(details.source) ?? "pointer")
          }
        >
          {confirmIcon ? (
            <span data-icon="inline-start" className="inline-flex">
              {confirmIcon}
            </span>
          ) : null}
          {confirmLabel}
        </Button>
      </Part>
      {still ? null : <Bar ms={total * 1000} tone={tone} key={total} />}
    </div>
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
  onCancel,
}: {
  size: ConfirmMorphSize;
  face: "pending" | "done" | "error";
  fullWidth: boolean;
  reduced: boolean;
  text: Record<"pending" | "done" | "error" | "retry" | "undo" | "undoing" | "cancel", string>;
  hasUndo: boolean;
  undoing: boolean;
  onUndo: () => void;
  onRetry: () => void;
  onCancel: () => void;
}) {
  const label = (children: React.ReactNode, className: string) => (
    <Part index={1} reduced={reduced} className={cn("items-center", fullWidth && "min-w-0 flex-1")}>
      <span className={cn("font-medium", fullWidth && "truncate", className)}>{children}</span>
    </Part>
  );
  return (
    <div
      data-slot="confirm-morph-result"
      className={cn(
        "flex flex-1 items-stretch gap-2 p-0.5 ok-text",
        "[--ok-spinner-size:var(--ok-face-icon)] [&_svg]:size-(--ok-face-icon) [&_svg]:shrink-0",
        fullWidth && "w-full",
      )}
    >
      <Part index={0} reduced={reduced} className="items-center ps-2.5">
        {face === "pending" ? (
          <span aria-hidden="true" className="ok-spinner shrink-0" />
        ) : face === "done" ? (
          // The check pops in and draws itself; under reduced motion it is simply there.
          <m.span
            aria-hidden="true"
            className="ok-draw inline-flex text-foreground"
            initial={reduced ? false : { scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={SPRING_POP}
          >
            <Icon icon={Tick02Icon} className="[--ok-draw-length:21]" />
          </m.span>
        ) : (
          <Icon icon={Alert02Icon} aria-hidden="true" className="text-destructive" />
        )}
      </Part>
      {face === "pending"
        ? label(undoing ? text.undoing : text.pending, "pe-2.5 text-muted-foreground")
        : face === "done"
          ? label(text.done, hasUndo ? "text-foreground" : "pe-2.5 text-foreground")
          : label(text.error, "text-destructive")}
      {face === "done" && hasUndo ? (
        <Part index={2} reduced={reduced}>
          <Button data-part="undo" variant="ghost" size={size} className={INNER} onClick={onUndo}>
            {text.undo}
          </Button>
        </Part>
      ) : null}
      {face === "error" ? (
        <>
          <Part index={2} reduced={reduced}>
            <Button
              data-part="retry"
              variant="outline"
              size={size}
              className={INNER}
              onClick={onRetry}
            >
              {text.retry}
            </Button>
          </Part>
          <Part index={3} reduced={reduced}>
            <Button variant="ghost" size={size} className={INNER} onClick={onCancel}>
              {text.cancel}
            </Button>
          </Part>
        </>
      ) : null}
    </div>
  );
}

export { ConfirmMorph };
export type {
  ConfirmMorphHandler,
  ConfirmMorphProps,
  ConfirmMorphReason,
  ConfirmMorphSize,
  ConfirmMorphState,
  ConfirmMorphTone,
  ConfirmMorphVariant,
};
