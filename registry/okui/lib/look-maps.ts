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
 * What a text field does on focus without `focusRing`: no halo. Only the halo; the mark is
 * `FIELD_FOCUS`, which every field keeps. A soft field keeps no edge, except the red one of an
 * invalid field.
 */
export const FIELD_QUIET_FOCUS: Record<FieldVariant, string> = {
  outline: "focus-visible:outline-none!",
  soft: "focus-visible:outline-none! [&:not([aria-invalid=true],[data-invalid])]:focus-visible:border-transparent!",
  bare: "focus-visible:outline-none!",
};

/** What `focusRing` puts back on a bare field: a rounded box with its inline padding, so the text does not touch the halo. */
export const FIELD_BARE_RING = "rounded-(--ok-radius-control) px-2.5";

// The keyboard focus mark (decision D82: every text field shows one in all three looks, and
// `focusRing` only adds the halo). The ring token is the same gray as the strong edge in the neutral theme
// (`--ring` and `--border-strong` are both `oklch(0.58 0 0)` in light), so an edge that only "takes
// the ring color" does not change at all. The mark is the ring color pulled a little toward the text
// color: far enough from the edge to read at 3:1, and still red on an invalid field, whose ring
// color is the destructive one.
const MARK_COLOR = "[--ok-mark:color-mix(in_oklab,var(--ok-ring-color)_15%,var(--foreground))]";

/** What the mark of each look is: the edge made stronger, a thin edge on the fill, a line under the text. */
type Mark = Record<FieldVariant, string>;

/**
 * The mark of a text field in each look, with no halo, for the field that is itself the focused
 * element (an Input, a Textarea, an editor). `outline` keeps its edge and doubles it with an inset
 * line of the same color, so nothing moves; `soft` has no edge, so it gets a thin one; `bare` has
 * no box, so it gets a line under the text. `focusRing` does not turn it off: it adds the halo.
 */
const MARK_SELF: Mark = {
  outline: `${MARK_COLOR} focus-visible:border-(--ok-mark)! focus-visible:inset-ring-1 focus-visible:inset-ring-(--ok-mark)`,
  soft: `${MARK_COLOR} focus-visible:inset-ring-1 focus-visible:inset-ring-(--ok-mark)`,
  bare: `${MARK_COLOR} focus-visible:shadow-[inset_0_-2px_0_0_var(--ok-mark)]`,
};

/** The same mark on a box that holds the focused control: a group, a Select, a Tag input. */
const MARK_WITHIN: Mark = {
  outline: `${MARK_COLOR} [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:border-(--ok-mark)! [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:inset-ring-1 [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:inset-ring-(--ok-mark)`,
  soft: `${MARK_COLOR} [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:inset-ring-1 [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:inset-ring-(--ok-mark)`,
  bare: `${MARK_COLOR} [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:shadow-[inset_0_-2px_0_0_var(--ok-mark)]`,
};

/** The same mark on a box whose focus is one of its parts: the segments of a date field. */
const MARK_PART: Mark = {
  outline: `${MARK_COLOR} has-[[data-type]:focus-visible]:border-(--ok-mark)! has-[[data-type]:focus-visible]:inset-ring-1 has-[[data-type]:focus-visible]:inset-ring-(--ok-mark)`,
  soft: `${MARK_COLOR} has-[[data-type]:focus-visible]:inset-ring-1 has-[[data-type]:focus-visible]:inset-ring-(--ok-mark)`,
  bare: `${MARK_COLOR} has-[[data-type]:focus-visible]:shadow-[inset_0_-2px_0_0_var(--ok-mark)]`,
};

/** The soft halo `focusRing` adds around a box that holds the focused control. */
const HALO_WITHIN =
  "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]";
const HALO_PART =
  "has-[[data-type]:focus-visible]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]";

/** No halo on a box around a focused control (`ok-focus-ring-group` draws one for a text control). */
const QUIET_WITHIN = "[&:has(:is(input,textarea):focus-visible)]:outline-none!";
/** A look with no edge keeps it transparent on focus, unless the field is invalid. */
const QUIET_WITHIN_EDGE =
  "[&:has(:is(input,textarea):focus-visible):not(:has([aria-invalid=true],[data-invalid]))]:border-transparent!";
/** The same for a field whose focus is a part. */
const QUIET_PART = "has-[[data-type]:focus-visible]:outline-none!";
const QUIET_PART_EDGE =
  "[&:not([data-problem])]:has-[[data-type]:focus-visible]:border-transparent!";

const join = (...parts: string[]) => parts.filter(Boolean).join(" ");

type FocusMap = Record<FieldVariant, { quiet: string; ring: string }>;

/**
 * What a text field does on keyboard focus, by look and by `focusRing`. `quiet` (the default) is
 * the mark alone; `ring` is the mark and the soft halo, and gives a bare field a box to draw it on.
 * Read it as `FIELD_FOCUS.self[variant][focusRing ? "ring" : "quiet"]`.
 *
 * - `self`: the field is the focused element (an Input, a Textarea, a mention editor). The halo is
 *   the `ok-focus-field` utility, which the quiet map hides.
 * - `within`: the field is a box around the focused control (a group, a Select, a Tag input, an
 *   Expanding search). The focused part is the text control or the trigger inside, so a clear
 *   button keeps its own ring.
 * - `part`: the focus is one part of the field (a segment of a date).
 */
export const FIELD_FOCUS = {
  self: {
    outline: { quiet: join(MARK_SELF.outline, FIELD_QUIET_FOCUS.outline), ring: MARK_SELF.outline },
    soft: { quiet: join(MARK_SELF.soft, FIELD_QUIET_FOCUS.soft), ring: MARK_SELF.soft },
    bare: {
      quiet: join(MARK_SELF.bare, FIELD_QUIET_FOCUS.bare),
      ring: join(MARK_SELF.bare, FIELD_BARE_RING),
    },
  },
  within: {
    outline: {
      quiet: join(MARK_WITHIN.outline, QUIET_WITHIN),
      ring: join(MARK_WITHIN.outline, HALO_WITHIN),
    },
    soft: {
      quiet: join(MARK_WITHIN.soft, QUIET_WITHIN, QUIET_WITHIN_EDGE),
      ring: join(
        MARK_WITHIN.soft,
        "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:border-(--ok-ring-color)",
        HALO_WITHIN,
      ),
    },
    bare: {
      quiet: join(MARK_WITHIN.bare, QUIET_WITHIN, QUIET_WITHIN_EDGE),
      ring: join(
        MARK_WITHIN.bare,
        FIELD_BARE_RING,
        "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:border-(--ok-ring-color)",
        HALO_WITHIN,
      ),
    },
  },
  part: {
    outline: {
      quiet: join(MARK_PART.outline, QUIET_PART),
      ring: join(MARK_PART.outline, HALO_PART),
    },
    soft: {
      quiet: join(MARK_PART.soft, QUIET_PART, QUIET_PART_EDGE),
      ring: join(
        MARK_PART.soft,
        "has-[[data-type]:focus-visible]:border-(--ok-ring-color)",
        HALO_PART,
      ),
    },
    bare: {
      quiet: join(MARK_PART.bare, QUIET_PART, QUIET_PART_EDGE),
      ring: join(
        MARK_PART.bare,
        FIELD_BARE_RING,
        "has-[[data-type]:focus-visible]:border-(--ok-ring-color)",
        HALO_PART,
      ),
    },
  },
} satisfies Record<"self" | "within" | "part", FocusMap>;

/** The mark of the box that slides to the focused slot of a Code input. It is always drawn. */
export const FIELD_MARK_SLOT = `${MARK_COLOR} border-(--ok-mark)`;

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
