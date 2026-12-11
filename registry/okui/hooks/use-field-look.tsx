// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

/** The three looks every field has: the edge and a light fill, a fill with no edge, or no box. */
export type FieldVariant = "outline" | "soft" | "bare";

type FieldLook = {
  variant?: FieldVariant;
  /** Whether a field draws a soft halo around its edge while it has the keyboard focus. */
  focusRing?: boolean;
};

/**
 * What a raised surface (a card, a calendar, a panel) wears in each look, so that a surface and the
 * fields on it change together. `outline` is the edge with a light shadow, `soft` has no edge: a
 * solid fill and a deeper shadow stand in for it, and `bare` has neither fill, edge nor shadow.
 * Write the same classes out in full where a component needs them: Tailwind reads the source.
 */
export const SURFACE_LOOK: Record<FieldVariant, string> = {
  outline: "border-border bg-card shadow-xs",
  soft: "border-transparent bg-card shadow-md",
  bare: "border-transparent bg-transparent shadow-none",
};

const FieldLookContext = createContext<FieldLook>({});

/**
 * Sets how every field below it looks, unless the field says otherwise: the variant, and whether
 * the focus ring is drawn. Without it a field is `outline` and has no halo. A provider inside
 * another one changes only what it names. Memoize nothing: the two values are primitives.
 */
export function FieldLookProvider({
  variant,
  focusRing,
  children,
}: FieldLook & { children: ReactNode }) {
  const parent = useContext(FieldLookContext);
  const value = useMemo(
    () => ({ variant: variant ?? parent.variant, focusRing: focusRing ?? parent.focusRing }),
    [variant, focusRing, parent.variant, parent.focusRing],
  );
  return <FieldLookContext.Provider value={value}>{children}</FieldLookContext.Provider>;
}

/**
 * The variant and the focus ring a field uses: its own props first, then the nearest
 * `FieldLookProvider`, then `outline` without a halo. Every field takes its look from here, so the
 * defaults are the same on all of them.
 */
export function useFieldLook(own: FieldLook): Required<FieldLook> {
  const inherited = useContext(FieldLookContext);
  return {
    variant: own.variant ?? inherited.variant ?? "outline",
    focusRing: own.focusRing ?? inherited.focusRing ?? false,
  };
}
