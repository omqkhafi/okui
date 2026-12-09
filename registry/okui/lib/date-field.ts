// SPDX-License-Identifier: Apache-2.0

import type { FieldSize } from "@/lib/okui/inset";

export type { FieldSize };

// The heights are the control tokens, so a date field, an Input and a Button sit level at every
// size, with the radius and the inline space of an Input, and its text size.
export const FIELD_SIZE: Record<FieldSize, string> = {
  xs: "h-(--ok-control-xs) rounded-(--ok-radius-control-xs) px-2 text-xs",
  sm: "h-(--ok-control-sm) rounded-(--ok-radius-control-sm) px-2.5 text-sm",
  default: "h-(--ok-control-md) rounded-(--ok-radius-control) px-2.5 text-sm",
  lg: "h-(--ok-control-lg) rounded-(--ok-radius-control-lg) px-2.5 text-sm",
  xl: "h-(--ok-control-xl) rounded-(--ok-radius-control-xl) px-3 text-base",
  "2xl": "h-(--ok-control-2xl) rounded-(--ok-radius-control-2xl) px-3.5 text-lg",
};

/** A quiet button inside the end edge of a field: clear, or open the calendar. */
export const FIELD_BUTTON =
  "ok-press ok-focus-ring ok-hover pointer-events-auto inline-flex shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40";
