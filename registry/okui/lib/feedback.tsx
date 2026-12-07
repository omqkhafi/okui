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
  source: "pointer" | "keyboard" | "agent";
  on?: boolean;
};

export type FeedbackHandlers = Partial<Record<FeedbackEvent, (detail: FeedbackDetail) => void>>;

export type EmitFeedback = (event: FeedbackEvent, detail: FeedbackDetail) => void;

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
    () => (enabled ? (event, detail) => handlers[event]?.(detail) : noop),
    [handlers, enabled],
  );
  return <FeedbackContext.Provider value={emit}>{children}</FeedbackContext.Provider>;
}

export function useFeedback(): EmitFeedback {
  return useContext(FeedbackContext);
}
