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

/** The three looks of a field, as on an Input: an edge and a light fill, a fill with no edge, or no box. */
export type DateFieldVariant = "outline" | "soft" | "bare";

// An invalid or successful edge still wins over `soft`: the field's own state classes are more
// specific. A bare field has no edge to color, so an invalid one turns its text red instead.
export const DATE_VARIANT: Record<DateFieldVariant, string> = {
  outline: "",
  soft: "border-transparent bg-muted hover:border-transparent hover:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_5%)] data-readonly:bg-transparent",
  bare: "rounded-none border-0 bg-transparent px-0 shadow-none hover:bg-transparent data-[problem]:text-destructive [&:has([data-problem])]:text-destructive",
};

// The focus of a date field is its part: the fill that shows which one has it is always there. With
// `focusRing` the box takes the ring color on its edge, with the soft halo, as an Input does.
export const DATE_FOCUS: Record<DateFieldVariant, { quiet: string; ring: string }> = {
  outline: {
    quiet: "",
    ring: "has-[[data-type]:focus-visible]:border-(--ok-ring-color) has-[[data-type]:focus-visible]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]",
  },
  soft: {
    quiet: "",
    ring: "has-[[data-type]:focus-visible]:border-(--ok-ring-color) has-[[data-type]:focus-visible]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]",
  },
  bare: {
    quiet: "",
    ring: "rounded-(--ok-radius-control) px-2.5 has-[[data-type]:focus-visible]:border-(--ok-ring-color) has-[[data-type]:focus-visible]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]",
  },
};
