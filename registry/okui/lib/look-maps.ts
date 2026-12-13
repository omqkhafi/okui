// SPDX-License-Identifier: Apache-2.0

import type { FieldVariant } from "@/hooks/okui/use-field-look";

// The three looks (`outline`, `soft`, `bare`) as classes, written once. A component that has a look
// takes the map of the part it draws from here and adds what only it needs, so a change to a look is
// made in one place. This file holds no state and no React, so a server component can read it.
//
// Class names are written out in full: Tailwind finds classes by reading the source, so a name
// built from pieces would never be generated. Whole classes may be joined with a space.

/** Whether a look has depth when nothing says otherwise: only `soft` does. */
export const hasOwnDepth = (variant: string): boolean => variant === "soft";

// ---- Surfaces: a card, a calendar, a chart, a panel ---------------------------------------------

/**
 * What a raised surface (a card, a calendar, a panel) wears in each look, so that a surface and the
 * fields on it change together. `outline` is the edge, `soft` has no edge and a solid fill stands in
 * for it, and `bare` has neither fill nor edge. Depth is not here: add `SURFACE_DEPTH` when the look
 * has it.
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

// ---- Boxes: an outline button, a command, a bar ---------------------------------------------------

/**
 * A control or a container that takes the look but has no fill logic of its own: `outline` is the
 * box the component already has, `soft` a muted fill with no edge, `bare` no box. The edge and the fill
 * of the `outline` look are the component's own, so it is empty here.
 */
export const BOX_LOOK: Record<FieldVariant, string> = {
  outline: "",
  soft: "border-transparent bg-muted",
  bare: "border-transparent bg-transparent",
};

/**
 * `BOX_LOOK` with the secondary fill in `soft`: the bar of a menu bar, and the fill of a popup that
 * keeps its shadow (`POPUP_LOOK_FLAT`).
 */
export const SECONDARY_LOOK: Record<FieldVariant, string> = {
  ...BOX_LOOK,
  soft: "border-transparent bg-secondary",
};

// ---- Text fields --------------------------------------------------------------------------------

/** The `soft` look of a field's box: a fill with no edge, and a little darker under the pointer. */
const FIELD_SOFT =
  "border-transparent bg-muted hover:border-transparent hover:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_5%)]";

/** The `bare` look of a field's box: the text alone, with no edge, fill, radius or inline padding. */
const FIELD_BARE = "rounded-none border-0 bg-transparent px-0 shadow-none hover:bg-transparent";

/**
 * The look of a field's box, by variant: `outline` is the edge and the light fill every field has,
 * `soft` a fill with no edge, `bare` no box. What a field adds to `soft` or `bare` (the filled state,
 * the invalid text) is passed in, since it depends on the element that carries the state.
 */
export function fieldLook(
  add: { soft?: string; bare?: string } = {},
): Record<FieldVariant, string> {
  const join = (base: string, extra?: string) => (extra ? `${base} ${extra}` : base);
  return {
    outline: "",
    soft: join(FIELD_SOFT, add.soft),
    bare: join(FIELD_BARE, add.bare),
  };
}

/** What an Input and a Textarea share: the look of the box when the control itself is the box. */
export const TEXT_FIELD_LOOK = fieldLook({
  soft: "data-filled:bg-muted",
  bare: "data-filled:bg-transparent [&:is([aria-invalid=true],[data-invalid])]:text-destructive",
});

/**
 * The `bare` look of a field made of a combobox (a Select, a Tag input): the box keeps its edge as
 * a transparent one, since the combobox draws its focus on it.
 */
export const COMBOBOX_BARE =
  "rounded-none border-transparent bg-transparent px-0 shadow-none hover:border-transparent hover:bg-transparent";

/**
 * What a text field does on focus without `focusRing`: no halo. An outline field still takes the
 * ring color on its edge, which is its focus mark; soft and bare keep no edge, and an invalid soft
 * field keeps its red one.
 */
export const FIELD_QUIET_FOCUS: Record<FieldVariant, string> = {
  outline: "focus-visible:outline-none!",
  soft: "focus-visible:outline-none! [&:not([aria-invalid=true],[data-invalid])]:focus-visible:border-transparent!",
  bare: "focus-visible:outline-none!",
};

/** What `focusRing` puts back on a bare field: a rounded box with its inline padding, so the text does not touch the halo. */
export const FIELD_BARE_RING = "rounded-(--ok-radius-control) px-2.5";

// ---- Popups: the list of a select, a menu, a command ----------------------------------------------

/**
 * What a popup wears in each look of the field it opens from: `outline` is the popup's own edge,
 * `soft` has no edge and a filled surface that lifts with a larger shadow, `bare` has no edge and no
 * shadow. A popup keeps its drop shadow otherwise: it floats.
 */
export const POPUP_LOOK: Record<FieldVariant, string> = {
  outline: "",
  soft: "border-transparent bg-secondary shadow-lg",
  bare: "border-transparent shadow-none",
};

/**
 * The edge of a popup that keeps its own fill and drop shadow in every look, because it hosts forms
 * whose fields must read on it: a popover, a dialog, a drawer. `outline` keeps the strong edge the
 * popup draws, `soft` and `bare` draw none.
 */
export const POPUP_EDGE: Record<FieldVariant, string> = {
  outline: "",
  soft: "border-transparent",
  bare: "border-transparent",
};

/** The popups that keep the shadow they have in `soft`: a drawer, a color picker, a Tag input's list. */
export const POPUP_LOOK_FLAT: Record<FieldVariant, string> = {
  ...POPUP_LOOK,
  soft: SECONDARY_LOOK.soft,
};
