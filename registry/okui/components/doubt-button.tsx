// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import { useMessages } from "@/hooks/okui/use-messages";
import { cn } from "@/lib/utils";

/** How long a question waits for the next press before the button returns to rest. */
const WAIT_MS = 5000;
/** A press sooner than this after the last one is a double click, not an answer. */
const SETTLE_MS = 350;

type DoubtButtonVariant = "default" | "secondary" | "destructive";

// The bar under the label, in the ink of the variant: how far through the questions.
const BAR: Record<DoubtButtonVariant, string> = {
  default: "bg-primary-foreground",
  secondary: "bg-foreground",
  destructive: "bg-destructive",
};

type DoubtButtonProps = Omit<
  ButtonProps,
  "variant" | "onClick" | "swapKey" | "state" | "fullWidth"
> & {
  variant?: DoubtButtonVariant;
  /** The questions, one for each extra press. An empty list makes a plain button. */
  confirmations?: React.ReactNode[];
  /** Runs once, on the press after the last question. A Promise shows loading, then the result. */
  onConfirm?: () => void | PromiseLike<unknown>;
  /** Milliseconds a question waits before the button returns to rest. `0` waits for ever. */
  timeout?: number;
  fullWidth?: boolean;
};

/**
 * A button that doubts you: each press asks one more question in place, a bar showing how far is
 * left, and only the press after the last one acts. Escape, leaving the button or waiting too long
 * starts over.
 */
function DoubtButton({
  variant = "secondary",
  confirmations,
  onConfirm,
  timeout = WAIT_MS,
  fullWidth = false,
  successText,
  className,
  children,
  onKeyDown,
  onBlur,
  ...props
}: DoubtButtonProps) {
  const messages = useMessages();
  const questions = confirmations ?? [messages.doubtSure, messages.doubtLast];
  const total = questions.length;
  const [step, setStep] = React.useState(0);
  const pressed = React.useRef(0);
  const at = Math.min(step, total);

  React.useEffect(() => {
    if (!at || !timeout) return;
    const timer = setTimeout(() => setStep(0), timeout);
    return () => clearTimeout(timer);
  }, [at, timeout]);

  const press = () => {
    const now = Date.now();
    if (now - pressed.current < SETTLE_MS) return;
    pressed.current = now;
    if (at < total) return setStep(at + 1);
    setStep(0);
    return (async () => onConfirm?.())();
  };

  return (
    <span data-slot="doubt-button" className={cn("relative inline-grid", fullWidth && "w-full")}>
      <Button
        {...props}
        variant={variant}
        fullWidth={fullWidth}
        swapKey={String(at)}
        successText={successText ?? messages.done}
        data-step={at}
        className={className}
        onClick={press}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          // A held Enter repeats its click, which would run through every question at once.
          if (event.key === "Enter" && event.repeat) event.preventDefault();
          if (event.key === "Escape" && at) {
            event.preventDefault();
            event.stopPropagation();
            setStep(0);
          }
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setStep(0);
        }}
      >
        {at ? questions[at - 1] : children}
      </Button>
      <span
        aria-hidden="true"
        data-slot="doubt-button-bar"
        className={cn(
          "pointer-events-none absolute inset-x-2.5 bottom-1 flex h-0.5 transition-opacity motion-reduce:transition-none",
          at ? "opacity-100" : "opacity-0",
        )}
      >
        <span
          className={cn(
            "h-full rounded-full opacity-70 transition-[width] duration-(--ok-dur-base) ease-(--ok-ease-out) motion-reduce:transition-none",
            BAR[variant],
          )}
          style={{ width: `${total ? (at / total) * 100 : 0}%` }}
        />
      </span>
      <span role="status" className="sr-only">
        {at ? questions[at - 1] : ""}
      </span>
    </span>
  );
}

export { DoubtButton };
export type { DoubtButtonProps, DoubtButtonVariant };
