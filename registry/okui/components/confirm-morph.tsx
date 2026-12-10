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
import { useMessages } from "@/hooks/okui/use-messages";
import {
  nextFace,
  PausableTimer,
  resolveHold,
  resolveTime,
  RESULT_DEFAULT_MS,
  RESULT_UNDO_DEFAULT_MS,
  TIMEOUT_DEFAULT_MS,
  tooSoon,
  type ConfirmEvent,
  type ConfirmFace,
} from "@/lib/okui/confirm-morph";
import { feedbackSource, useFeedback, type FeedbackDetail } from "@/lib/okui/feedback";
import { DURATION, EASE_OUT, SPRING_SWAP } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

type ConfirmMorphVariant = "default" | "outline" | "secondary" | "ghost" | "destructive";
type ConfirmMorphSize = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
type ConfirmMorphTone = "default" | "destructive";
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

// What each size sets besides the Buttons: the height every face keeps, the text, and the icon.
const SIZES: Record<ConfirmMorphSize, string> = {
  xs: "h-(--ok-control-xs) text-xs [--ok-face-icon:0.75rem]",
  sm: "h-(--ok-control-sm) text-[0.8rem] [--ok-face-icon:0.875rem]",
  default: "h-(--ok-control-md) text-sm [--ok-face-icon:1rem]",
  lg: "h-(--ok-control-lg) text-sm [--ok-face-icon:1rem]",
  xl: "h-(--ok-control-xl) text-base [--ok-face-icon:1.125rem]",
  "2xl": "h-(--ok-control-2xl) text-lg [--ok-face-icon:1.25rem]",
};

// The fill that a hold draws over Confirm: the solid form of what the button is beneath it.
const FILL: Record<ConfirmMorphTone, string> = {
  default: "bg-primary text-primary-foreground",
  destructive: "bg-destructive text-background",
};

// The bar that counts the timeout down.
const BAR: Record<ConfirmMorphTone, string> = {
  default: "bg-muted-foreground/60",
  destructive: "bg-destructive/60",
};

// The slack around the faces that keeps the focus ring of a button from being cut by the clip.
const SLACK = "box-content px-1 -mx-1 py-1 -my-1";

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
  /** The look of the first button. A `destructive` one also makes the question destructive. */
  variant?: ConfirmMorphVariant;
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
  variant = "default",
  tone,
  size = "default",
  fullWidth = false,
  reserve = false,
  holdToConfirm,
  timeout,
  timeoutProgress = false,
  resultTimeout,
  closeOnOutsidePress = true,
  closeOnBlur = true,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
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
  const emit = useFeedback();
  const reduced = useReducedMotion() ?? false;
  const id = React.useId();
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  const [timer] = React.useState(() => new PausableTimer());
  const [phase, setPhase] = React.useState<"idle" | "pending" | "done" | "error">("idle");
  const [openState, setOpenState] = React.useState(defaultOpen);
  const [hint, setHint] = React.useState("");
  const controlled = openProp !== undefined;
  const open = (controlled ? openProp : openState) && !disabled;
  const face: ConfirmFace = phase !== "idle" ? phase : open ? "confirming" : "idle";

  const answerTone: ConfirmMorphTone =
    tone ?? (variant === "destructive" ? "destructive" : "default");
  const holdMs = resolveHold(holdToConfirm);
  const timeoutMs = resolveTime(timeout, TIMEOUT_DEFAULT_MS);
  const resultMs = resolveTime(resultTimeout, onUndo ? RESULT_UNDO_DEFAULT_MS : RESULT_DEFAULT_MS);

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
      hold.current?.stop();
    };
  }, [timer]);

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
    setOpen(false, reason);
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
    const find = (slot: string) =>
      root.querySelector<HTMLElement>(`[data-part="${slot}"]:not([inert])`);
    const node =
      target === "root"
        ? root
        : find(target === "undo" ? "undo" : target === "retry" ? "retry" : target);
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
        run("confirm");
      },
    });
    hold.current = {
      stop: () => {
        if (done) return;
        controls.stop();
        hold.current = null;
        timer.release("press");
        animate(fill, 0, reduced ? { duration: 0 } : SPRING_SWAP);
      },
    };
  };

  const endHold = () => {
    if (!hold.current) return;
    hold.current.stop();
    setHint(messages.confirmMorphHoldShort);
  };

  // --- What a screen reader hears --------------------------------------------------------------

  const promptText = textOf(text.prompt) ?? messages.confirmMorphPrompt;
  const spoken =
    face === "confirming"
      ? (announcement ??
        (holdMs ? messages.confirmMorphAskHold : messages.confirmMorphAsk)
          .replace("{prompt}", promptText)
          .replace("{confirm}", text.confirm))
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

  const [width, setWidth] = React.useState<number>();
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

  // Follows the natural width of the face now shown. The first reading is the width it already has.
  const measure = React.useCallback((node: HTMLElement | null) => {
    if (!node) return;
    observer.current?.disconnect();
    const read = () => setWidth(node.getBoundingClientRect().width);
    read();
    observer.current = new ResizeObserver(read);
    observer.current.observe(node);
  }, []);

  const measureQuestion = React.useCallback((node: HTMLElement | null) => {
    if (!node) return;
    reserver.current?.disconnect();
    const read = () => setReserved(node.getBoundingClientRect().width);
    read();
    reserver.current = new ResizeObserver(read);
    reserver.current.observe(node);
  }, []);

  const confirmPress = (via: FeedbackDetail["source"]) => {
    if (tooSoon(openedAt.current, Date.now())) return;
    source.current = via;
    run("confirm");
  };

  const question = (still: boolean) => (
    <Question
      still={still}
      id={`${id}-prompt`}
      hintId={`${id}-hold`}
      prompt={text.prompt}
      confirmLabel={text.confirm}
      cancelLabel={text.cancel}
      confirmIcon={confirmIcon}
      size={size}
      tone={answerTone}
      holdMs={holdMs}
      fullWidth={fullWidth}
      fill={fill}
      agentConfirm={agentConfirm}
      bar={timeoutProgress && !still && timeoutMs > 0 ? timeoutMs : 0}
      timer={timer}
      onCancel={() => cancel("cancel")}
      onPress={(via) => confirmPress(via)}
      onHoldStart={beginHold}
      onHoldEnd={endHold}
      messages={messages}
    />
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
        if (current === "confirming") cancel("escape");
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
            data-slot="confirm-morph-viewport"
            className={cn("grid overflow-hidden", SLACK, fullWidth && "w-full min-w-0")}
            initial={false}
            animate={fullWidth ? undefined : { width: width ?? "auto" }}
            transition={reduced ? { duration: 0 } : SPRING_SWAP}
          >
            <AnimatePresence initial={false}>
              {face === "idle" ? (
                <Frame key="idle" measure={measure} reduced={reduced} fullWidth={fullWidth}>
                  <Button
                    data-part="trigger"
                    variant={variant}
                    size={size}
                    fullWidth={fullWidth}
                    disabled={disabled}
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
                </Frame>
              ) : face === "confirming" ? (
                <Frame key="confirming" measure={measure} reduced={reduced} fullWidth={fullWidth}>
                  {question(false)}
                </Frame>
              ) : (
                <Frame key={face} measure={measure} reduced={reduced} fullWidth={fullWidth}>
                  <Result
                    face={face}
                    size={size}
                    fullWidth={fullWidth}
                    tone={answerTone}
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
                </Frame>
              )}
            </AnimatePresence>
          </m.div>
        </MotionConfig>
      </LazyMotion>
      {reserve && !fullWidth ? (
        <div
          ref={measureQuestion}
          aria-hidden="true"
          inert
          className="pointer-events-none invisible absolute start-0 top-0 w-max"
        >
          {question(true)}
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

// One face, sitting against the start edge of the viewport at its natural width. The one that
// leaves stays where it is, fades, and cannot be reached while it does.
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
  const blur = reduced ? "blur(0px)" : "blur(2px)";
  const fade = (seconds: number) => ({ duration: reduced ? 0 : seconds, ease: EASE_OUT });
  return (
    <m.div
      ref={measure}
      data-slot="confirm-morph-face"
      inert={!present}
      className={cn(
        "col-start-1 row-start-1 inline-flex items-center justify-self-start whitespace-nowrap",
        fullWidth ? "w-full" : "w-max",
      )}
      initial={{ opacity: 0, filter: blur }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, filter: blur, transition: fade(DURATION.swapOut) }}
      transition={{ ...fade(DURATION.swapIn), delay: reduced ? 0 : DURATION.swapOut * 0.75 }}
    >
      {children}
    </m.div>
  );
}

type QuestionProps = {
  /** The copy that only measures the width: no bar, no hold handlers, nothing to act on. */
  still: boolean;
  id: string;
  hintId: string;
  prompt: React.ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  confirmIcon: React.ReactNode;
  size: ConfirmMorphSize;
  tone: ConfirmMorphTone;
  holdMs: number;
  fullWidth: boolean;
  fill: MotionValue<number>;
  agentConfirm: ButtonProps["agentConfirm"];
  /** The length of the timeout when a bar shows it, else 0. */
  bar: number;
  timer: PausableTimer;
  onCancel: () => void;
  onPress: (via: FeedbackDetail["source"]) => void;
  onHoldStart: (via: FeedbackDetail["source"]) => void;
  onHoldEnd: () => void;
  messages: ReturnType<typeof useMessages>;
};

function Question({
  still,
  id,
  hintId,
  prompt,
  confirmLabel,
  cancelLabel,
  confirmIcon,
  size,
  tone,
  holdMs,
  fullWidth,
  fill,
  agentConfirm,
  bar,
  timer,
  onCancel,
  onPress,
  onHoldStart,
  onHoldEnd,
  messages,
}: QuestionProps) {
  const barRef = React.useRef<HTMLSpanElement>(null);

  // The bar is one animation that waits when the timer is held and goes on when it is let go.
  React.useEffect(() => {
    const node = barRef.current;
    if (!node || !bar) return;
    const run = node.animate([{ width: "100%" }, { width: "0%" }], {
      duration: bar,
      easing: "linear",
      fill: "forwards",
    });
    if (timer.paused) run.pause();
    const off = timer.listen((paused) => (paused ? run.pause() : run.play()));
    return () => {
      off();
      run.cancel();
    };
  }, [bar, timer]);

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
        "relative inline-flex items-center gap-2 ok-text",
        SIZES[size],
        "[--ok-spinner-size:var(--ok-face-icon)]",
        fullWidth && "w-full",
      )}
    >
      <span
        id={id}
        data-slot="confirm-morph-prompt"
        className={cn("font-medium text-foreground", fullWidth && "min-w-0 flex-1 truncate")}
      >
        {prompt}
      </span>
      <Button
        data-part="cancel"
        variant="outline"
        size={size}
        onClick={still ? undefined : onCancel}
        tabIndex={still ? -1 : undefined}
      >
        {cancelLabel}
      </Button>
      <Button
        data-part="confirm"
        variant={tone === "destructive" ? "destructive" : holding ? "secondary" : "default"}
        size={size}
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
      {holding ? (
        <span id={hintId} className="sr-only">
          {messages.confirmMorphHold}
        </span>
      ) : null}
      {bar ? (
        <span
          aria-hidden="true"
          data-slot="confirm-morph-progress"
          className="pointer-events-none absolute inset-x-0 top-full mt-0.5 h-0.5"
        >
          <span
            ref={barRef}
            className={cn(
              "absolute inset-y-0 start-0 w-full rounded-(--ok-radius-full)",
              BAR[tone],
            )}
          />
        </span>
      ) : null}
    </div>
  );
}

function Result({
  face,
  size,
  fullWidth,
  tone,
  text,
  hasUndo,
  undoing,
  onUndo,
  onRetry,
  onCancel,
}: {
  face: "pending" | "done" | "error";
  size: ConfirmMorphSize;
  fullWidth: boolean;
  tone: ConfirmMorphTone;
  text: Record<"pending" | "done" | "error" | "retry" | "undo" | "undoing" | "cancel", string>;
  hasUndo: boolean;
  undoing: boolean;
  onUndo: () => void;
  onRetry: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      data-slot="confirm-morph-result"
      className={cn(
        "inline-flex items-center gap-2 ok-text",
        SIZES[size],
        "[--ok-spinner-size:var(--ok-face-icon)] [&_svg]:size-(--ok-face-icon) [&_svg]:shrink-0",
        fullWidth && "w-full",
      )}
    >
      {face === "pending" ? (
        <>
          <span aria-hidden="true" className="ok-spinner shrink-0" />
          <span className="font-medium text-muted-foreground">
            {undoing ? text.undoing : text.pending}
          </span>
        </>
      ) : face === "done" ? (
        <>
          <Icon icon={Tick02Icon} aria-hidden="true" />
          <span
            className={cn("font-medium text-foreground", fullWidth && "min-w-0 flex-1 truncate")}
          >
            {text.done}
          </span>
          {hasUndo ? (
            <Button data-part="undo" variant="ghost" size={size} onClick={onUndo}>
              {text.undo}
            </Button>
          ) : null}
        </>
      ) : (
        <>
          <Icon
            icon={Alert02Icon}
            aria-hidden="true"
            className={tone === "destructive" ? "text-destructive" : undefined}
          />
          <span
            className={cn("font-medium text-destructive", fullWidth && "min-w-0 flex-1 truncate")}
          >
            {text.error}
          </span>
          <Button data-part="retry" variant="outline" size={size} onClick={onRetry}>
            {text.retry}
          </Button>
          <Button variant="ghost" size={size} onClick={onCancel}>
            {text.cancel}
          </Button>
        </>
      )}
    </div>
  );
}

export { ConfirmMorph };
export type {
  ConfirmMorphHandler,
  ConfirmMorphProps,
  ConfirmMorphReason,
  ConfirmMorphSize,
  ConfirmMorphTone,
  ConfirmMorphVariant,
};
