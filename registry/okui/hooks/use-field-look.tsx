// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

import { DEFAULT_LOOK } from "@/lib/okui/look";

/** The three looks every field has: the edge and a light fill, a fill with no edge, or no box. */
export type FieldVariant = "outline" | "soft" | "bare";

export type FieldLook = {
  variant?: FieldVariant;
  /** Whether a field draws a soft halo around its edge while it has the keyboard focus. */
  focusRing?: boolean;
};

/** A field's look, and whether what is raised around it is drawn with depth. */
export type Look = FieldLook & {
  /**
   * Whether raised surfaces and controls have depth: the lit edge and the resting shadow. Left
   * out, only the `soft` look does. A popup keeps its drop shadow either way, since it floats.
   */
  depth?: boolean;
};

/**
 * What a raised surface (a card, a calendar, a panel) wears in each look, so that a surface and the
 * fields on it change together. `outline` is the edge, `soft` has no edge and a solid fill stands in
 * for it, and `bare` has neither fill nor edge. Depth is not here: add `SURFACE_DEPTH` when the look
 * has it. Write the same classes out in full where a component needs them: Tailwind reads the source.
 */
export const SURFACE_LOOK: Record<FieldVariant, string> = {
  outline: "border-border bg-card",
  soft: "border-transparent bg-card",
  bare: "border-transparent bg-transparent shadow-none",
};

/** The depth of a raised surface. `bare` has no box, so nothing to raise. */
export const SURFACE_DEPTH: Record<FieldVariant, string> = {
  outline: "shadow-xs inset-shadow-lit-bordered",
  soft: "shadow-md inset-shadow-lit",
  bare: "",
};

/** The depth of a raised control with no border of its own: a filled button, a thumb, a tile. */
export const CONTROL_DEPTH = "shadow-xs inset-shadow-lit";

/**
 * The lit edge alone, for what already has its shadow: a popup or a dialog keeps its drop shadow
 * in every look, because it floats, and takes this when the look has depth.
 */
export const LIT_EDGE: Record<FieldVariant, string> = {
  outline: "inset-shadow-lit-bordered",
  soft: "inset-shadow-lit",
  bare: "",
};

const FieldLookContext = createContext<Look>({});

/**
 * Sets how every field below it looks, unless the field says otherwise: the variant, whether the
 * focus ring is drawn, and whether raised things have depth. Without it a field takes `DEFAULT_LOOK` (lib/okui/look.ts): `outline`, no
 * halo, unless an OKUI preset chose another. A provider inside
 * another one changes only what it names. Memoize nothing: the values are primitives.
 */
export function FieldLookProvider({
  variant,
  focusRing,
  depth,
  children,
}: Look & { children: ReactNode }) {
  const parent = useContext(FieldLookContext);
  const value = useMemo(
    () => ({
      variant: variant ?? parent.variant,
      focusRing: focusRing ?? parent.focusRing,
      depth: depth ?? parent.depth,
    }),
    [variant, focusRing, depth, parent.variant, parent.focusRing, parent.depth],
  );
  return <FieldLookContext.Provider value={value}>{children}</FieldLookContext.Provider>;
}

/**
 * The variant, the focus ring and the depth a component uses: its own props first, then the nearest
 * `FieldLookProvider`, then `DEFAULT_LOOK`. Every field takes its look from here, so the
 * defaults are the same on all of them. Depth that nothing names follows the variant: `soft` only.
 */
export function useFieldLook(own: Look): Required<Look> {
  const inherited = useContext(FieldLookContext);
  const variant = own.variant ?? inherited.variant ?? DEFAULT_LOOK.variant;
  return {
    variant,
    focusRing: own.focusRing ?? inherited.focusRing ?? DEFAULT_LOOK.focusRing,
    depth: own.depth ?? inherited.depth ?? (DEFAULT_LOOK as Look).depth ?? variant === "soft",
  };
}
