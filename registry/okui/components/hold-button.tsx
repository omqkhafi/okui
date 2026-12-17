// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CloseIcon } from "@/lib/okui/icons/close";
import { cn } from "@/lib/utils";

/**
 * The face of the button. `short` is after letting go early, `armed` is after one activation that
 * could not be held (a screen reader's), waiting for the second.
 */
type HoldPhase = "idle" | "holding" | "short" | "armed" | "running" | "success" | "error";
type HoldEvent =
  | "start"
  | "release"
  | "cancel"
  | "complete"
  | "activate"
  | "resolve"
  | "reject"
  | "settle";

/** How long the hold lasts when `holdDuration` says nothing, in milliseconds. */
const HOLD_MS = 1000;
/** How long the result and the early-release hint stay, and how long `armed` waits. */
const RESULT_MS = 1600;
const HINT_MS = 1600;
const ARMED_MS = 5000;

/** The next face. An event that means nothing in a phase leaves it as it is. */
function holdNext(phase: HoldPhase, event: HoldEvent): HoldPhase {
  const busy = phase === "running" || phase === "success";
  switch (event) {
    case "start":
      return busy ? phase : "holding";
    case "release":
      return phase === "holding" ? "short" : phase;
    case "cancel":
      return phase === "holding" || phase === "armed" ? "idle" : phase;
    case "complete":
      return phase === "holding" || phase === "armed" ? "running" : phase;
    case "activate":
      return busy || phase === "holding" ? phase : "armed";
    case "resolve":
      return phase === "running" ? "success" : phase;
    case "reject":
      return phase === "running" ? "error" : phase;
    case "settle":
      return phase === "short" || phase === "armed" || phase === "success" ? "idle" : phase;
  }
}

type HoldButtonVariant = "default" | "secondary" | "destructive";

// The fill that sweeps across during a hold: the solid form of what the button is, with the text
// in the color that reads on it.
const FILL: Record<HoldButtonVariant, string> = {
  default:
    "bg-[color-mix(in_oklab,var(--primary),var(--primary-foreground)_30%)] text-primary-foreground",
  secondary: "bg-primary text-primary-foreground",
  destructive: "bg-destructive text-background",
};

// Swept from the start of the line. A hold fills in the time it takes; letting go drains it quickly,
// or at once under reduced motion. Forced colors drop fills, so the sweep takes the highlight.
const SWEEP = [
  "pointer-events-none absolute inset-0 inline-flex items-center justify-center gap-[inherit] rounded-[var(--ok-radius-self,var(--ok-radius-control))]",
  "[clip-path:inset(0_100%_0_0)] rtl:[clip-path:inset(0_0_0_100%)] data-full:[clip-path:inset(0)]",
  "transition-[clip-path] duration-(--ok-dur-base) ease-(--ok-ease-out) motion-reduce:not-data-full:duration-0",
  "data-full:duration-(--ok-hold-ms) data-full:ease-linear",
  "forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-color-adjust-none",
].join(" ");

type HoldButtonProps = Omit<
  ButtonProps,
  | "variant"
  | "onClick"
  | "state"
  | "swapKey"
  | "ripple"
  | "loadingText"
  | "successText"
  | "errorText"
  | "labels"
> & {
  variant?: HoldButtonVariant;
  /** How long to hold, in milliseconds. */
  holdDuration?: number;
  /** Runs once, when the hold is complete. A Promise shows loading, then success or the error. */
  onHold?: () => void | PromiseLike<unknown>;
  onHoldStart?: () => void;
  /** The hold was let go or cancelled before it was complete. */
  onHoldCancel?: () => void;
  loadingText?: string;
  successText?: string;
  errorText?: string;
};

/**
 * A button that acts only after it has been held: for an action that a stray click must not
 * start, without a dialog. A fill sweeps across while the pointer, Space or Enter is held; letting
 * go or pressing Escape cancels. A screen reader cannot hold, so it activates twice instead, and
 * an agent's press counts at once (a destructive one is marked for a person to confirm).
 */
function HoldButton({
  variant = "secondary",
  size = "default",
  holdDuration = HOLD_MS,
  onHold,
  onHoldStart,
  onHoldCancel,
  loadingText,
  successText,
  errorText,
  disabled,
  className,
  children,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  onKeyDown,
  onKeyUp,
  onBlur,
  onContextMenu,
  "aria-describedby": describedBy,
  ...props
}: HoldButtonProps) {
  const messages = useMessages();
  const emit = useFeedback();
  const hintId = React.useId();
  const [phase, setPhase] = React.useState<HoldPhase>("idle");
  // The phase as handlers and timers see it: two events can land before a render.
  const live = React.useRef<HoldPhase>("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const iconOnly = size?.startsWith("icon") ?? false;

  const go = React.useCallback((event: HoldEvent) => {
    const next = holdNext(live.current, event);
    const changed = next !== live.current;
    live.current = next;
    if (changed) setPhase(next);
    return changed;
  }, []);

  const after = (ms: number, run: () => void) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(run, ms);
  };
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const result = (event: "resolve" | "reject") => {
    if (!go(event)) return;
    emit(event === "resolve" ? "success" : "error", { source: "system" });
    if (event === "resolve") after(RESULT_MS, () => go("settle"));
  };

  const complete = () => {
    clearTimeout(timer.current);
    if (!go("complete")) return;
    let out: void | PromiseLike<unknown>;
    try {
      out = onHold?.();
    } catch (error) {
      result("reject");
      throw error;
    }
    if (typeof (out as PromiseLike<unknown> | undefined)?.then !== "function") {
      return result("resolve");
    }
    (out as PromiseLike<unknown>).then(
      () => result("resolve"),
      () => result("reject"),
    );
  };

  const start = () => {
    if (disabled || live.current === "holding" || !go("start")) return;
    onHoldStart?.();
    after(holdDuration, complete);
  };

  const stop = (event: "release" | "cancel") => {
    if (live.current !== "holding") return;
    clearTimeout(timer.current);
    go(event);
    onHoldCancel?.();
    if (event === "release") after(HINT_MS, () => go("settle"));
  };

  // The key or the pointer may be let go where the button cannot hear it.
  const stopRef = React.useRef(stop);
  React.useEffect(() => {
    stopRef.current = stop;
  });
  React.useEffect(() => {
    if (phase !== "holding") return;
    const away = () => stopRef.current("cancel");
    window.addEventListener("blur", away);
    document.addEventListener("visibilitychange", away);
    return () => {
      window.removeEventListener("blur", away);
      document.removeEventListener("visibilitychange", away);
    };
  }, [phase]);

  const running = phase === "running";
  const faces: { phase: HoldPhase; content: React.ReactNode }[] = [
    { phase: "idle", content: children },
    { phase: "short", content: iconOnly ? children : messages.holdButtonShort },
    { phase: "armed", content: iconOnly ? children : messages.holdButtonAgain },
    {
      phase: "running",
      content: (
        <>
          <span className="ok-spinner" aria-hidden="true" />
          {iconOnly ? (
            <span className="sr-only">{loadingText ?? messages.loading}</span>
          ) : (
            (loadingText ?? messages.loading)
          )}
        </>
      ),
    },
    ...(["success", "error"] as const).map((name) => {
      const text =
        name === "success" ? (successText ?? messages.done) : (errorText ?? messages.tryAgain);
      return {
        phase: name,
        content: (
          <>
            <Icon icon={name === "success" ? CheckIcon : CloseIcon} />
            {iconOnly ? <span className="sr-only">{text}</span> : text}
          </>
        ),
      };
    }),
  ];
  // Holding draws the resting face, so the two share one cell and nothing moves.
  const shown: HoldPhase = phase === "holding" ? "idle" : phase;
  const current = faces.find((face) => face.phase === shown)!.content;
  const full = phase === "holding" || running;
  const announced =
    phase === "short"
      ? messages.holdButtonShort
      : phase === "armed"
        ? messages.holdButtonAgain
        : phase === "running"
          ? (loadingText ?? messages.loading)
          : phase === "success"
            ? (successText ?? messages.done)
            : phase === "error"
              ? (errorText ?? messages.tryAgain)
              : "";

  return (
    <>
      <Button
        {...props}
        variant={variant}
        size={size}
        tone={phase === "success" ? "success" : "none"}
        disabled={disabled}
        data-phase={phase}
        aria-busy={running || undefined}
        aria-disabled={running || undefined}
        aria-describedby={describedBy ? `${describedBy} ${hintId}` : hintId}
        className={cn("select-none [-webkit-touch-callout:none]", className)}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (event.defaultPrevented || event.button !== 0) return;
          // The hold keeps the pointer, so drifting off the button does not end it.
          event.currentTarget.setPointerCapture?.(event.pointerId);
          start();
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          stop("release");
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          stop("cancel");
        }}
        onLostPointerCapture={(event) => {
          onLostPointerCapture?.(event);
          stop("release");
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "Escape" && live.current === "holding") {
            event.preventDefault();
            event.stopPropagation();
            stop("cancel");
          }
          if (event.defaultPrevented || (event.key !== " " && event.key !== "Enter")) return;
          // The key's own click is silenced, and so is the repeat of a held key.
          event.preventDefault();
          if (event.repeat || disabled || running) return;
          emit("press", { source: "keyboard" });
          start();
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event);
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          stop("release");
        }}
        onBlur={(event) => {
          onBlur?.(event);
          stop("cancel");
        }}
        onContextMenu={(event) => {
          onContextMenu?.(event);
          event.preventDefault();
        }}
        onClick={(_event, details) => {
          // A hold is the answer. A click counts only from what has no way to hold.
          if (disabled) return;
          const source = feedbackSource(details.source);
          if (details.source === "agent") {
            go("activate");
            complete();
          } else if (details.source === "virtual" && source !== "pointer") {
            if (live.current === "armed") complete();
            else if (go("activate")) after(ARMED_MS, () => go("settle"));
          }
        }}
      >
        <span className="grid place-items-center">
          {faces.map((face) => (
            <span
              key={face.phase}
              data-slot={face.phase === shown ? "hold-button-face" : undefined}
              className={cn(
                "inline-flex items-center justify-center gap-(--ok-button-gap) [grid-area:1/1]",
                face.phase !== shown && "invisible",
              )}
            >
              {face.content}
            </span>
          ))}
        </span>
        <span
          aria-hidden="true"
          data-slot="hold-button-fill"
          data-full={full ? "" : undefined}
          style={{ "--ok-hold-ms": `${holdDuration}ms` } as React.CSSProperties}
          className={cn(SWEEP, FILL[variant])}
        >
          {current}
        </span>
      </Button>
      <span id={hintId} className="sr-only">
        {messages.holdButtonHint}
      </span>
      <span role="status" className="sr-only">
        {announced}
      </span>
    </>
  );
}

export { HoldButton, holdNext };
export type { HoldButtonProps, HoldButtonVariant, HoldPhase };
