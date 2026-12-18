// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";

import { DEFAULT_LOOK } from "@/lib/okui/look";

/** The two looks of a text field: a fill with no edge, or no box. */
export type FieldVariant = "soft" | "bare";

export type FieldLook = {
  variant?: FieldVariant;
  /** Whether a field draws a soft halo around its focus mark while it has the keyboard focus. */
  focusRing?: boolean;
};

const FieldLookContext = createContext<FieldLook>({});

// Whether the pointer or the keyboard is moving the focus, noted on <html> for the field's mark
// (lib/okui/look-maps.ts). Typing in a field does not count as moving; Tab does. One pair of listeners for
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
 * halo, unless an OKUI preset chose another. A provider inside another one changes only what it
 * names.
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
 * The look of a text field: its own props first, then the nearest `FieldLookProvider`, then
 * `DEFAULT_LOOK`. Every field takes its look from here, so the defaults are the same on all of them.
 */
export function useFieldLook(own: FieldLook): Required<FieldLook> {
  const inherited = useContext(FieldLookContext);
  useEffect(trackPointerFocus, []);
  return {
    variant: own.variant ?? inherited.variant ?? DEFAULT_LOOK.variant,
    focusRing: own.focusRing ?? inherited.focusRing ?? DEFAULT_LOOK.focusRing,
  };
}
