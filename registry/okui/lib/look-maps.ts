// SPDX-License-Identifier: Apache-2.0

import type { FieldVariant } from "@/hooks/okui/use-field-look";

// The two looks of a text field (`soft`, `bare`) and the keyboard focus marks of the controls, as
// classes, written once. A component takes the map of the part it draws from here and adds what only
// it needs, so a change is made in one place. This file holds no state and no React, so a server
// component can read it.
//
// Class names are written out in full: Tailwind finds classes by reading the source, so a name
// built from pieces would never be generated. Whole classes may be joined with a space.

// ---- Text fields --------------------------------------------------------------------------------

/** The `soft` look of a field's box: a fill with no edge, and a little darker under the pointer. */
const FIELD_SOFT =
  "border-transparent bg-muted hover:border-transparent hover:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_5%)]";

/** The `bare` look of a field's box: the text alone, with no edge, fill, radius or inline padding. */
const FIELD_BARE = "rounded-none border-0 bg-transparent px-0 shadow-none hover:bg-transparent";

/**
 * The look of a field's box, by variant: `soft` a fill with no edge, `bare` no box. What a field
 * adds to `soft` or `bare` (the filled state) is passed in, since it depends on the element that
 * carries the state.
 */
export function fieldLook(
  add: { soft?: string; bare?: string } = {},
): Record<FieldVariant, string> {
  const join = (base: string, extra?: string) => (extra ? `${base} ${extra}` : base);
  return {
    soft: join(FIELD_SOFT, add.soft),
    bare: join(FIELD_BARE, add.bare),
  };
}

/** What `focusRing` puts back on a bare field: a rounded box with its inline padding, so the text does not touch the halo. */
export const FIELD_BARE_RING = "rounded-(--ok-radius-control) px-2.5";

// The keyboard focus mark of a text field (decision D82): every look has one, `focusRing` only
// adds the halo.
//
//   soft     no edge to strengthen, so the mark is a thin ring set 2px off the surface (an
//            outline outside the box, not a border) and the fill lifting a step toward the light.
//   bare     no mark: the caret alone. A line under the text comes only from `focusLine`
//            (`FOCUS_LINE`, lib/okui/control.ts), the box and halo only from `focusRing`.
//
// The color is `--ok-mark`: the ring color as it is, which the theme keeps at 3:1 against the page,
// a card and a popup. On an invalid field the ring color is the destructive one, so the mark is
// red. The halo of `focusRing` is the soft 25% tint of the ring color: a 2px ring that fills the
// gap under the mark in `soft`, a box with its padding in `bare`.
// Under more contrast a ring-colored mark is pulled toward the text color and every 1px mark is
// 2px. The share of the ring color is `--ok-mark-share`: what turns the ring red for an invalid
// value sets it to 100%, so the mark stays red instead of turning almost black.
const MARK_RING =
  "[--ok-mark:var(--ok-ring-color)] contrast-more:[--ok-mark:color-mix(in_oklab,var(--ok-ring-color)_var(--ok-mark-share,15%),var(--foreground))]";
// A text field matches `:focus-visible` on a click too. Foundation turns `--ok-field-mark` clear while
// the pointer is what moves the focus, so a click shows the deeper fill alone and Tab shows the mark.
const MARK_FIELD =
  "[--ok-mark:var(--ok-field-mark,var(--ok-ring-color))] contrast-more:[--ok-mark:var(--ok-field-mark,color-mix(in_oklab,var(--ok-ring-color)_var(--ok-mark-share,15%),var(--foreground)))]";

const SELF_MARK_SOFT =
  "focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-(--ok-mark) focus-visible:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_9%)] contrast-more:focus-visible:outline-2";
const SELF_HALO_SOFT =
  "focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]";
const SELF_MARK_BARE = "";
const SELF_HALO_BARE =
  "focus-visible:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)] focus-visible:outline-offset-0";
const WITHIN_MARK_SOFT =
  "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-solid [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-1 [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-offset-2 [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-(--ok-mark) [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_9%)] contrast-more:[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-2";
const WITHIN_HALO_SOFT =
  "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:ring-2 [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:ring-[color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]";
const WITHIN_MARK_BARE = "";
const WITHIN_HALO_BARE =
  "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:border-(--ok-ring-color) [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)] [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-offset-0";
const PART_MARK_SOFT =
  "has-[[data-type]:focus-visible]:outline-solid has-[[data-type]:focus-visible]:outline-1 has-[[data-type]:focus-visible]:outline-offset-2 has-[[data-type]:focus-visible]:outline-(--ok-mark) has-[[data-type]:focus-visible]:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_9%)] contrast-more:has-[[data-type]:focus-visible]:outline-2";
const PART_HALO_SOFT =
  "has-[[data-type]:focus-visible]:ring-2 has-[[data-type]:focus-visible]:ring-[color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]";
const PART_MARK_BARE = "";
const PART_HALO_BARE =
  "has-[[data-type]:focus-visible]:border-(--ok-ring-color) has-[[data-type]:focus-visible]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)] has-[[data-type]:focus-visible]:outline-offset-0";

const EDITOR_MARK_SOFT =
  "has-[.ProseMirror:focus-visible]:outline-solid has-[.ProseMirror:focus-visible]:outline-1 has-[.ProseMirror:focus-visible]:outline-offset-2 has-[.ProseMirror:focus-visible]:outline-(--ok-mark) has-[.ProseMirror:focus-visible]:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_9%)] contrast-more:has-[.ProseMirror:focus-visible]:outline-2";
const EDITOR_HALO_SOFT =
  "has-[.ProseMirror:focus-visible]:ring-2 has-[.ProseMirror:focus-visible]:ring-[color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]";
const EDITOR_MARK_BARE = "";
const EDITOR_HALO_BARE =
  "has-[.ProseMirror:focus-visible]:border-(--ok-ring-color) has-[.ProseMirror:focus-visible]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)] has-[.ProseMirror:focus-visible]:outline-offset-0";

const join = (...parts: string[]) => parts.filter(Boolean).join(" ");

type FocusMap = Record<FieldVariant, { quiet: string; ring: string }>;

/**
 * What a text field does on keyboard focus, by look and by `focusRing`. `quiet` (the default) is
 * the mark alone; `ring` is the mark and the soft halo, and gives a bare field a box to draw it on.
 * Read it as `FIELD_FOCUS.self[variant][focusRing ? "ring" : "quiet"]`.
 *
 * - `self`: the field is the focused element (an Input, a Textarea, a mention editor).
 * - `within`: the field is a box around the focused control (a group, a Select, a Tag input, an
 *   Expanding search). The focused part is the text control or the trigger inside, so a clear
 *   button keeps its own ring.
 * - `part`: the focus is one part of the field (a segment of a date).
 * - `editor`: the field holds a rich text editor, whose focus is its editable area.
 */
export const FIELD_FOCUS = {
  self: {
    soft: {
      quiet: join(MARK_FIELD, SELF_MARK_SOFT),
      ring: join(MARK_FIELD, SELF_MARK_SOFT, SELF_HALO_SOFT),
    },
    bare: {
      quiet: join(MARK_FIELD, SELF_MARK_BARE),
      ring: join(MARK_FIELD, SELF_MARK_BARE, FIELD_BARE_RING, SELF_HALO_BARE),
    },
  },
  within: {
    soft: {
      quiet: join(MARK_FIELD, WITHIN_MARK_SOFT),
      ring: join(MARK_FIELD, WITHIN_MARK_SOFT, WITHIN_HALO_SOFT),
    },
    bare: {
      quiet: join(MARK_FIELD, WITHIN_MARK_BARE),
      ring: join(MARK_FIELD, WITHIN_MARK_BARE, FIELD_BARE_RING, WITHIN_HALO_BARE),
    },
  },
  editor: {
    soft: {
      quiet: join(MARK_FIELD, EDITOR_MARK_SOFT),
      ring: join(MARK_FIELD, EDITOR_MARK_SOFT, EDITOR_HALO_SOFT),
    },
    bare: {
      quiet: join(MARK_FIELD, EDITOR_MARK_BARE),
      ring: join(MARK_FIELD, EDITOR_MARK_BARE, FIELD_BARE_RING, EDITOR_HALO_BARE),
    },
  },
  part: {
    soft: {
      quiet: join(MARK_FIELD, PART_MARK_SOFT),
      ring: join(MARK_FIELD, PART_MARK_SOFT, PART_HALO_SOFT),
    },
    bare: {
      quiet: join(MARK_FIELD, PART_MARK_BARE),
      ring: join(MARK_FIELD, PART_MARK_BARE, FIELD_BARE_RING, PART_HALO_BARE),
    },
  },
} satisfies Record<"self" | "within" | "part" | "editor", FocusMap>;

// ---- Controls: the keyboard focus of everything that is not a text field -----------------------

/**
 * The keyboard focus of a control (a button, a toggle, a switch, a check, a radio, a menu bar item,
 * a day): a 1px ring in the ring color, 2px off the surface, always drawn (there is no `focusRing`
 * for a control). Under more contrast it is 2px, in a color close to the text.
 */
export const CONTROL_FOCUS = `${MARK_RING} focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-(--ok-mark) contrast-more:focus-visible:outline-2`;

/**
 * `CONTROL_FOCUS` drawn inside the control, for one in a track or a panel that would cut a line
 * outside it: a segmented item, a row of a navigation panel.
 */
export const CONTROL_FOCUS_INSET = `${MARK_RING} focus-visible:outline-1 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-(--ok-mark) contrast-more:focus-visible:outline-2`;

/** The same as `CONTROL_FOCUS`, for a card that shows it while the control inside it has the focus. */
export const CARD_FOCUS = `${MARK_RING} has-focus-visible:outline-1 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-(--ok-mark) contrast-more:has-focus-visible:outline-2`;

// ---- Popups: the list of a select, a menu, a command ----------------------------------------------

// What floats is told by its fill: it is the lightest layer. In light that is white (`--popover`), and
// in the dark, where a shadow barely shows, a step off the cards it may cover.
const FLOATING_FILL =
  "bg-popover dark:bg-[color-mix(in_oklab,var(--popover),var(--popover-foreground)_6%)]";

/**
 * What the list of a field wears in each look of the field it opens from: `soft` has no edge and the
 * floating fill with a larger shadow, `bare` has no edge and no shadow.
 */
export const POPUP_LOOK: Record<FieldVariant, string> = {
  soft: `border-transparent ${FLOATING_FILL} shadow-lg`,
  bare: "border-transparent shadow-none",
};
