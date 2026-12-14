// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import { SourceIcon, type IconSource } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { CheckIcon } from "@/lib/okui/icons/check";

/** One of the states a swap button steps through. */
export type SwapState = {
  /** Names the state, for `value` and `onValueChange`. */
  value: string;
  /** The text of the button, and so its accessible name. */
  label: string;
  /** Drawn before the label. A success state with none draws a check. */
  icon?: IconSource;
  /** The look of the button in this state. Without it, the button's own `variant`. */
  variant?: ButtonProps["variant"];
  /** A quiet tint for something that went well. */
  tone?: ButtonProps["tone"];
  /** Shown while `onAction` runs on the way into this state. */
  loadingText?: string;
  /** Milliseconds this state stays before the button moves to the next one by itself. */
  holdFor?: number;
};

export type SwapButtonProps = Omit<
  ButtonProps,
  "children" | "onClick" | "state" | "successText" | "swapKey" | "value" | "defaultValue"
> & {
  /** Each press moves to the next state, and past the last one back to the first. */
  states: readonly SwapState[];
  /** The state shown, when you keep it yourself. */
  value?: string;
  /** The first state of a button that keeps its own. Defaults to the first of `states`. */
  defaultValue?: string;
  onValueChange?: (value: string, state: SwapState) => void;
  /**
   * Runs on press, with the state the press leads to. Return a Promise and the button waits for it:
   * it moves on only if the Promise resolves.
   */
  onAction?: (next: SwapState, current: SwapState) => unknown;
};

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as { then?: unknown } | null)?.then === "function";

/** A button that steps through states, such as Follow and Following, or Send and Sent. */
function SwapButton({
  states,
  value,
  defaultValue,
  onValueChange,
  onAction,
  variant,
  tone,
  errorText,
  ...props
}: SwapButtonProps) {
  const messages = useMessages();
  const [own, setOwn] = React.useState(defaultValue ?? states[0]?.value);
  const [pending, setPending] = React.useState<SwapState>();
  // Only a change draws the check: the state a page opens with is simply there.
  const [moved, setMoved] = React.useState(false);

  const index = Math.max(
    0,
    states.findIndex((state) => state.value === (value ?? own)),
  );
  const current = states[index];
  const next = states[(index + 1) % states.length];

  const commit = (state: SwapState) => {
    setMoved(true);
    setOwn(state.value);
    onValueChange?.(state.value, state);
  };

  // A held state moves on by itself. The effect reads the latest commit without restarting the clock.
  const advance = React.useRef(() => {});
  React.useEffect(() => {
    advance.current = () => {
      if (next) commit(next);
    };
  });
  const hold = current?.holdFor;
  React.useEffect(() => {
    if (hold === undefined) return;
    const timer = setTimeout(() => advance.current(), hold);
    return () => clearTimeout(timer);
  }, [hold, index]);

  if (!current || !next) return null;

  const press = () => {
    const out = onAction?.(next, current);
    if (!isThenable(out)) return commit(next);
    setPending(next);
    return out.then(
      (result) => {
        setPending(undefined);
        commit(next);
        return result;
      },
      (error) => {
        setPending(undefined);
        throw error;
      },
    );
  };

  const success = current.tone === "success";
  // While it waits without a text of its own, the spinner takes the icon's place.
  const icon = pending ? null : current.icon ? (
    <span data-icon="inline-start" className="inline-flex">
      <SourceIcon source={current.icon} />
    </span>
  ) : success ? (
    <span data-icon="inline-start" className={moved ? "ok-draw inline-flex" : "inline-flex"}>
      <SourceIcon source={CheckIcon} className="[--ok-draw-length:22]" />
    </span>
  ) : null;

  return (
    <Button
      {...props}
      data-value={current.value}
      variant={current.variant ?? variant}
      tone={current.tone ?? tone}
      swapKey={current.value}
      loadingText={pending?.loadingText}
      errorText={errorText ?? messages.tryAgain}
      onClick={press}
    >
      {icon}
      {current.label}
    </Button>
  );
}

export { SwapButton };
