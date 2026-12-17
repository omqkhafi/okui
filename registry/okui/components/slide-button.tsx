// SPDX-License-Identifier: Apache-2.0
"use client";

import { Slider, SliderControl, SliderThumb, SliderTrack } from "@ui-sdk/react/slider";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { useFeedback } from "@/lib/okui/feedback";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { CloseIcon } from "@/lib/okui/icons/close";
import { cn } from "@/lib/utils";

/** How far along the track the handle must be let go. */
const THRESHOLD = 0.9;
/** How long the result stays before the handle returns. */
const RESET_MS = 1600;
/** How far one arrow key moves the handle, out of 100. */
const KEY_STEP = 25;

type SlidePhase = "idle" | "running" | "success" | "error";
type SlideButtonVariant = "default" | "secondary" | "destructive";
type SlideButtonSize = "default" | "lg";

// The handle is the one solid fill; the trail behind it is a wash of the same color.
const HANDLE: Record<SlideButtonVariant, string> = {
  default: "bg-primary text-primary-foreground",
  secondary: "bg-card text-foreground shadow-sm dark:bg-foreground/14",
  destructive: "bg-destructive text-background",
};
const TRAIL: Record<SlideButtonVariant, string> = {
  default: "bg-primary/15",
  secondary: "bg-foreground/10",
  destructive: "bg-destructive/15",
};
const SIZES: Record<SlideButtonSize, string> = {
  default: "[--ok-slide-button-height:var(--ok-control-xl)] text-sm",
  lg: "[--ok-slide-button-height:var(--ok-control-2xl)] text-base",
};

/**
 * Where a key or a screen reader's swipe takes the handle: the ends for Home and End, and a
 * quarter of the track otherwise, since a slider's own single step would take a hundred presses.
 */
function slideStep(value: number, next: number): number {
  const toEnd = (next <= 0 || next >= 100) && Math.abs(next - value) > KEY_STEP;
  if (toEnd) return next <= 0 ? 0 : 100;
  const way = Math.sign(next - value);
  return Math.min(100, Math.max(0, value + way * KEY_STEP));
}

type SlideButtonProps = Omit<React.ComponentProps<"div">, "children" | "onChange"> & {
  /** What the slide does, such as "Slide to pay". It is also the name of the handle. */
  label?: string;
  /** Runs once, when the handle is let go past the threshold. A Promise shows loading. */
  onConfirm?: () => void | PromiseLike<unknown>;
  variant?: SlideButtonVariant;
  size?: SlideButtonSize;
  /** The fraction of the track the handle must reach, from 0 to 1. */
  threshold?: number;
  /** Milliseconds the result stays before the handle returns. `0` keeps it. */
  resetAfter?: number;
  disabled?: boolean;
  successText?: string;
  errorText?: string;
};

/**
 * A track whose handle has to be dragged to the end: a gesture no stray click can make. Let go
 * short of the threshold and it springs back. The handle is a real slider, so the arrow keys and a
 * screen reader move it too. It fills its container, and shrinks beside a neighbor.
 */
function SlideButton({
  label,
  onConfirm,
  variant = "default",
  size = "default",
  threshold = THRESHOLD,
  resetAfter = RESET_MS,
  disabled = false,
  successText,
  errorText,
  className,
  onKeyDown,
  onBlur,
  ...props
}: SlideButtonProps) {
  const messages = useMessages();
  const emit = useFeedback();
  const hintId = React.useId();
  const [value, setValue] = React.useState(0);
  const [phase, setPhase] = React.useState<SlidePhase>("idle");
  const busy = React.useRef(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const name = label ?? messages.slideConfirm;
  const end = Math.min(1, Math.max(0.1, threshold)) * 100;

  const settle = (next: "success" | "error") => {
    setPhase(next);
    emit(next, { source: "system" });
    if (!resetAfter) return;
    timer.current = setTimeout(() => {
      busy.current = false;
      setPhase("idle");
      setValue(0);
    }, resetAfter);
  };

  const confirm = () => {
    if (busy.current) return;
    busy.current = true;
    setValue(100);
    setPhase("running");
    emit("press", { source: "pointer" });
    void (async () => onConfirm?.())().then(
      () => settle("success"),
      () => settle("error"),
    );
  };

  const rest = () => {
    if (!busy.current) setValue(0);
  };

  const done = phase === "success" || phase === "error";
  const status =
    phase === "running"
      ? messages.loading
      : phase === "success"
        ? (successText ?? messages.done)
        : phase === "error"
          ? (errorText ?? messages.tryAgain)
          : "";

  return (
    <div
      {...props}
      data-slot="slide-button"
      data-phase={phase}
      className={cn("w-full min-w-0", SIZES[size], className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === "Escape") rest();
      }}
      onBlur={(event) => {
        onBlur?.(event);
        rest();
      }}
    >
      <Slider
        className="group/slide"
        value={value}
        min={0}
        max={100}
        step={1}
        thumbAlignment="edge"
        disabled={disabled}
        readOnly={phase !== "idle"}
        format={(at) => `${at}%`}
        onValueChange={(next, details) => {
          const to = next as number;
          // A press on the track must not jump the handle there: only dragging it counts.
          if (details.reason === "track-press") return details.cancel();
          if (details.reason === "step-key" || details.reason === "accessibility-adjust") {
            details.cancel();
            const at = slideStep(value, to);
            if (at >= end) return confirm();
            return setValue(at);
          }
          setValue(to);
          if (details.reason !== "drag" && to >= end) confirm();
        }}
        onValueCommit={(next, details) => {
          if (details.reason !== "drag") return;
          if ((next as number) >= end) confirm();
          else rest();
        }}
      >
        <SliderControl
          className={cn(
            "pointer-events-none relative flex h-(--ok-slide-button-height) w-full items-center rounded-(--ok-radius-control) p-1 transition-colors motion-reduce:transition-none forced-colors:border",
            // A result colors the whole track, so its word reads on it.
            phase === "success"
              ? "bg-success/12"
              : phase === "error"
                ? "bg-destructive/12"
                : "bg-foreground/8",
            disabled && "opacity-50",
          )}
        >
          <span
            aria-hidden="true"
            data-slot="slide-button-label"
            className={cn(
              "absolute inset-0 flex items-center justify-center px-(--ok-slide-button-height) font-medium whitespace-nowrap text-muted-foreground",
              done && (phase === "success" ? "text-success" : "text-destructive"),
            )}
            // The label gives way as the handle comes over it.
            style={{ opacity: done ? 1 : Math.max(0, 1 - value / 50) }}
          >
            {done ? status : name}
          </span>
          <SliderTrack className="relative h-full w-full">
            <span
              aria-hidden="true"
              data-slot="slide-button-trail"
              className={cn(
                "absolute inset-y-0 start-0 rounded-[max(0px,calc(var(--ok-radius-control)-0.25rem))] group-data-dragging/slide:transition-none",
                "transition-[width,opacity] duration-(--ok-dur-base) ease-(--ok-ease-out) motion-reduce:transition-none",
                TRAIL[variant],
                value && !done ? "opacity-100" : "opacity-0",
              )}
              style={{
                width: `calc(${value}% + (var(--ok-slide-button-height) - 0.5rem) * ${1 - value / 100})`,
              }}
            />
            <SliderThumb
              aria-label={name}
              aria-describedby={hintId}
              data-agent-confirm={messages.confirmByPerson}
              className={cn(
                "pointer-events-auto grid aspect-square h-full cursor-grab touch-none place-items-center rounded-[max(0px,calc(var(--ok-radius-control)-0.25rem))] data-dragging:cursor-grabbing",
                "transition-[inset-inline-start] duration-(--ok-dur-base) ease-(--ok-ease-out) data-dragging:transition-none motion-reduce:transition-none",
                "[--ok-mark:var(--ok-ring-color)] has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-(--ok-mark) contrast-more:[--ok-mark:color-mix(in_oklab,var(--ok-ring-color)_15%,var(--foreground))] contrast-more:has-[:focus-visible]:outline-2 forced-colors:border",
                HANDLE[variant],
              )}
            >
              {phase === "running" ? (
                <span className="ok-spinner" aria-hidden="true" />
              ) : (
                <Icon
                  icon={
                    phase === "success"
                      ? CheckIcon
                      : phase === "error"
                        ? CloseIcon
                        : ChevronRightIcon
                  }
                  className={cn("size-4", phase === "idle" && "rtl:-scale-x-100")}
                />
              )}
            </SliderThumb>
          </SliderTrack>
        </SliderControl>
      </Slider>
      <span id={hintId} className="sr-only">
        {messages.slideHint}
      </span>
      <span role="status" className="sr-only">
        {status}
      </span>
    </div>
  );
}

export { SlideButton, slideStep };
export type { SlideButtonProps, SlideButtonSize, SlideButtonVariant, SlidePhase };
