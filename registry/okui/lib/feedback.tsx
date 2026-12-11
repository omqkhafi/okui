// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

export const FEEDBACK_EVENTS = [
  "press",
  "toggle",
  "select",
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
