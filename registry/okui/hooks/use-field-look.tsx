// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";

import { DEFAULT_LOOK } from "@/lib/okui/look";

/** The three looks of the fields that have not moved to the flat style yet. */
export type FieldVariant = "outline" | "soft" | "bare";

/** The two looks of a flat text field: a fill with no edge, or no box. */
export type FlatVariant = "soft" | "bare";

/** What a flat text field takes: its variant, and whether it draws the soft halo around its focus mark. */
export type FlatLook = {
  variant?: FlatVariant;
  focusRing?: boolean;
};

/**
 * A look read as one of the two flat ones: `bare` stays, every other reads as `soft`. A stored or
 * coded `outline` is the way it is read.
 */
export function flatVariant(variant: FieldVariant): FlatVariant;
export function flatVariant(variant: FieldVariant | undefined): FlatVariant | undefined;
export function flatVariant(variant: FieldVariant | undefined): FlatVariant | undefined {
  return variant === undefined ? undefined : variant === "bare" ? "bare" : "soft";
}

export type FieldLook = {
  variant?: FieldVariant;
  /** Whether a field draws a soft halo around its edge while it has the keyboard focus. */
  focusRing?: boolean;
};

// The maps of the three looks live in lib/okui/look-maps.ts, which holds no React and so can be
// read by a server component too. This one is re-exported so an import from here keeps working.
export { SURFACE_LOOK } from "@/lib/okui/look-maps";

const FieldLookContext = createContext<FieldLook>({});

// Whether the pointer or the keyboard is moving the focus, noted on <html> for the field's mark
// (look-maps.ts). Typing in a field does not count as moving; Tab does. One pair of listeners for
// the page, added by the first field on it.
let tracking = false;
function trackPointerFocus() {
  if (tracking) return;
  tracking = true;
  const root = document.documentElement;
  document.addEventListener("pointerdown", () => (root.dataset.okPointer = ""), true);
  document.addEventListener(
    "keydown",
    (event) => {
      const target = event.target as Element | null;
      if (event.key === "Tab" || !target?.matches?.("input, textarea, [contenteditable]")) {
        delete root.dataset.okPointer;
      }
    },
    true,
  );
}

/**
 * Sets how every field below it looks, unless the field says otherwise: the variant, whether the
 * focus ring is drawn. Without it a field takes `DEFAULT_LOOK` (lib/okui/look.ts): `soft`, no
 * halo, unless an OKUI preset chose another. A provider inside
 * another one changes only what it names. Memoize nothing: the values are primitives.
 */
export function FieldLookProvider({
  variant,
  focusRing,
  children,
}: FieldLook & { children: ReactNode }) {
  const parent = useContext(FieldLookContext);
  const value = useMemo(
    () => ({
      variant: variant ?? parent.variant,
      focusRing: focusRing ?? parent.focusRing,
    }),
    [variant, focusRing, parent.variant, parent.focusRing],
  );
  return <FieldLookContext.Provider value={value}>{children}</FieldLookContext.Provider>;
}

/**
 * The look of a flat text field (Input, Textarea, Input group): its own props first, then the nearest
 * `FieldLookProvider`, then `DEFAULT_LOOK`. There are two variants, `soft` and `bare`; a provider that says `outline` is read as `soft`.
 */
export function useFlatFieldLook(own: FlatLook): Required<FlatLook> {
  const inherited = useContext(FieldLookContext);
  useEffect(trackPointerFocus, []);
  return {
    variant: own.variant ?? flatVariant(inherited.variant ?? DEFAULT_LOOK.variant),
    focusRing: own.focusRing ?? inherited.focusRing ?? DEFAULT_LOOK.focusRing,
  };
}

/**
 * The variant and the focus ring a component that has not moved to the flat style uses: its own
 * props first, then the nearest `FieldLookProvider`, then `DEFAULT_LOOK`. Every field takes its
 * look from here, so the defaults are the same on all of them.
 */
export function useFieldLook(own: FieldLook): Required<FieldLook> {
  const inherited = useContext(FieldLookContext);
  useEffect(trackPointerFocus, []);
  return {
    variant: own.variant ?? inherited.variant ?? DEFAULT_LOOK.variant,
    focusRing: own.focusRing ?? inherited.focusRing ?? DEFAULT_LOOK.focusRing,
  };
}
