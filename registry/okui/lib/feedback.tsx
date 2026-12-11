// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

export const FEEDBACK_EVENTS = [
  "press",
  "toggle",
  "select",
  "drag",
  "open",
  "close",
  "success",
  "error",
  "warning",
  "notify",
  "dismiss",
] as const;

export type FeedbackEvent = (typeof FEEDBACK_EVENTS)[number];

export type FeedbackDetail = {
  /**
   * Who or what caused it: a person with a pointer or the keyboard, an agent, or the page itself
   * (`"system"`: a toast that arrives, a countdown that ends), which no person is acting on.
   */
  source: "pointer" | "keyboard" | "agent" | "system";
  on?: boolean;
};

/** What `toggle` carries beyond the source: the state the control moved to. */
export type ToggleDetail = FeedbackDetail & { on: boolean };

type DetailOf<Event extends FeedbackEvent> = Event extends "toggle" ? ToggleDetail : FeedbackDetail;

// A handler that takes the general `FeedbackDetail` still fits any event, `toggle` included.
export type FeedbackHandlers = { [Event in FeedbackEvent]?: (detail: DetailOf<Event>) => void };

export type EmitFeedback = <Event extends FeedbackEvent>(
  event: Event,
  detail: DetailOf<Event>,
) => void;

/**
 * What UI SDK reports as the source of a change, as the feedback seam names it. A change with no
 * person or agent behind it (`"programmatic"`: a reset, a controller, a restored value) is not a
 * user activation and makes no feedback, so it has no answer here.
 */
export function feedbackSource(
  source: "mouse" | "touch" | "pen" | "keyboard" | "virtual" | "programmatic" | "agent",
): FeedbackDetail["source"] | undefined {
  if (source === "agent") return "agent";
  if (source === "keyboard" || source === "virtual") return "keyboard";
  if (source === "mouse" || source === "touch" || source === "pen") return "pointer";
  return undefined;
}

const noop: EmitFeedback = () => {};

const FeedbackContext = createContext<EmitFeedback>(noop);

// Memoize `handlers` in the caller; a new object each render makes `emit` change identity.
export function FeedbackProvider({
  handlers,
  enabled = true,
  children,
}: {
  handlers: FeedbackHandlers;
  enabled?: boolean;
  children: ReactNode;
}) {
  const emit = useMemo<EmitFeedback>(
    () =>
      enabled
        ? (event, detail) =>
            (handlers[event] as ((detail: FeedbackDetail) => void) | undefined)?.(detail)
        : noop,
    [handlers, enabled],
  );
  return <FeedbackContext.Provider value={emit}>{children}</FeedbackContext.Provider>;
}

export function useFeedback(): EmitFeedback {
  return useContext(FeedbackContext);
}

type ChangeDetails = {
  source?: Parameters<typeof feedbackSource>[0];
  canceled?: boolean;
};

/**
 * Wraps an `onOpenChange` so that a surface a person opens or closes reports `open` or `close`
 * once. A controller, a restored state and a change that the handler cancels report nothing.
 */
export function useOpenFeedback<Details extends ChangeDetails>(
  onOpenChange?: (open: boolean, details: Details) => void,
) {
  const emit = useFeedback();
  return (open: boolean, details: Details) => {
    onOpenChange?.(open, details);
    const source = details.source ? feedbackSource(details.source) : undefined;
    if (source && !details.canceled) emit(open ? "open" : "close", { source });
  };
}

// The details are the last argument of a UI SDK change handler.
function changeSource(args: unknown[]): FeedbackDetail["source"] | undefined {
  const details = args[args.length - 1];
  if (!details || typeof details !== "object") return undefined;
  const { source, canceled } = details as ChangeDetails;
  return source && !canceled ? feedbackSource(source) : undefined;
}

/**
 * Wraps a change handler (`onValueChange`, `onSelect`) so that a choice a person makes reports
 * `select` once. A controller, a restored value and a change the handler cancels report nothing.
 */
export function useSelectFeedback<Args extends unknown[], Result>(
  handler?: (...args: Args) => Result,
) {
  const emit = useFeedback();
  return (...args: Args): Result | undefined => {
    const result = handler?.(...args);
    const source = changeSource(args);
    if (source) emit("select", { source });
    return result;
  };
}

/**
 * Wraps an `onCheckedChange` (`(checked, details)`) so that a person turning an option on or off
 * reports `toggle` with the state it moved to.
 */
export function useToggleFeedback<Details, Result>(
  handler?: (checked: boolean, details: Details) => Result,
) {
  const emit = useFeedback();
  return (checked: boolean, details: Details): Result | undefined => {
    const result = handler?.(checked, details);
    const source = changeSource([checked, details]);
    if (source) emit("toggle", { source, on: checked });
    return result;
  };
}

/**
 * Wraps an `onAction` (`(value, { event })`), which has no source of its own: a key press is the
 * keyboard, any other event a pointer. It reports `select` once.
 */
export function useActionFeedback<Value, Result>(
  handler?: (value: Value, details: { event?: Event }) => Result,
) {
  const emit = useFeedback();
  return (value: Value, details: { event?: Event }): Result | undefined => {
    const result = handler?.(value, details);
    emit("select", { source: details.event?.type.startsWith("key") ? "keyboard" : "pointer" });
    return result;
  };
}
