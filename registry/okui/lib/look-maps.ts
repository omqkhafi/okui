// SPDX-License-Identifier: Apache-2.0

import type { FieldVariant } from "@/hooks/okui/use-field-look";

// The three looks (`outline`, `soft`, `bare`) as classes, written once. A component that has a look
// takes the map of the part it draws from here and adds what only it needs, so a change to a look is
// made in one place. This file holds no state and no React, so a server component can read it.
//
// Class names are written out in full: Tailwind finds classes by reading the source, so a name
// built from pieces would never be generated. Whole classes may be joined with a space.

/** Whether a look has depth when nothing says otherwise. The style is flat, so none does. */
export const hasOwnDepth = (_variant: string): boolean => false;

// ---- Surfaces: a card, a calendar, a chart, a panel ---------------------------------------------

/**
 * What a raised surface (a card, a calendar, a panel) wears in each look, so that a surface and the
 * fields on it change together. `soft` (the default) has no edge: a solid fill and a shadow set it
 * off the page. `bare` has neither fill nor edge. `outline` is the edge. `SURFACE_DEPTH` adds the lit
 * edge where a project asks for `depth`.
 */
export const SURFACE_LOOK: Record<FieldVariant, string> = {
  outline: "border-border bg-card",
  soft: "border-transparent bg-card shadow-md",
  bare: "border-transparent bg-transparent shadow-none",
};

// The depth of the `soft` look is one stack, written once in the foundation styles (`--ok-lit`,
// `--ok-shadow-*`) and named here for each kind of thing. A component never
// writes a shadow of its own for it: it reads one of these when its resolved look has depth.
//
//   raised     a control that has no border of its own: the contact shadow and the lit edge.
//   surface    a card or a panel: the same stack, and a larger soft shadow under it in `soft`.
//   floating   a popup: its drop shadow is its own, so only the lit edge is added (`LIT_EDGE`).
//
// A text field has none, in any look: `soft` is a tonal fill on the page, flat, and what lifts it is
// the keyboard focus (see `FIELD_FOCUS`). Depth goes to what is raised: a control, a card, a popup.

/** The depth of a raised control with no border of its own: a filled button, a thumb, a tile. */
export const CONTROL_DEPTH = "shadow-xs inset-shadow-lit";

/** The same stack for a control inside a border, where the lit edge is quieter. */
export const CONTROL_DEPTH_BORDERED = "shadow-xs inset-shadow-lit-bordered";

/**
 * The depth of a control that is a box in the look it follows. `outline` has its edge, so the lit
 * edge is the quiet one; `soft` has none; `bare` has no box.
 */
export const BOX_DEPTH: Record<FieldVariant, string> = {
  outline: CONTROL_DEPTH_BORDERED,
  soft: CONTROL_DEPTH,
  bare: "",
};

/** The depth of a raised surface (a card, a calendar, a panel). `bare` has no box, so nothing to raise. */
export const SURFACE_DEPTH: Record<FieldVariant, string> = {
  outline: CONTROL_DEPTH_BORDERED,
  soft: "shadow-md inset-shadow-lit",
  bare: "",
};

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
 * `BOX_LOOK` with the secondary fill in `soft`: the bar of a menu bar.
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
  // A step of the fill for each state, and no edge in any of them. The filled ones are named too,
  // since a `data-` variant would otherwise win over the hover and the focus.
  soft: "data-filled:bg-muted data-filled:hover:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_5%)] data-filled:focus-visible:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_9%)] data-valid:border-transparent data-valid:bg-success/10 [&:is([aria-invalid=true],[data-invalid])]:border-transparent [&:is([aria-invalid=true],[data-invalid])]:hover:border-transparent [&:is([aria-invalid=true],[data-invalid])]:bg-destructive/12 data-readonly:bg-transparent data-readonly:hover:bg-transparent data-readonly:focus-visible:bg-transparent",
  bare: "data-filled:bg-transparent [&:is([aria-invalid=true],[data-invalid])]:text-destructive",
});

/**
 * The `bare` look of a field made of a combobox (a Select, a Tag input): the box keeps its edge as
 * a transparent one, since the combobox draws its focus on it.
 */
export const COMBOBOX_BARE =
  "rounded-none border-transparent bg-transparent px-0 shadow-none hover:border-transparent hover:bg-transparent";

/** What `focusRing` puts back on a bare field: a rounded box with its inline padding, so the text does not touch the halo. */
export const FIELD_BARE_RING = "rounded-(--ok-radius-control) px-2.5";

// The keyboard focus mark of a text field (decisions D82 and the three looks): every look has one,
// `focusRing` only adds the halo, and each look draws it in its own language.
//
//   outline  the edge made stronger. The same 1px border, a step darker: nothing is doubled.
//   soft     no edge to strengthen, so the mark is depth: a thin ring set 2px off the surface (an
//            outline outside the box, not a border) and the fill lifting a step toward the light.
//   bare     the lightest line that passes 3:1: 1px under the text.
//
// The color is `--ok-mark`. `outline` takes the ring color pulled toward the text color, so a border
// of it is clearly stronger than the strong edge it replaces; `soft` and `bare` take the ring color
// as it is, which the theme keeps at 3:1 against the page, a card and a popup. On an invalid field
// the ring color is the destructive one, so the mark is red. The halo of `focusRing` is the soft
// 25% tint of the ring color: an outline around the edge in `outline`, a 2px ring that fills the
// gap under the mark in `soft`, a box with its padding in `bare`.
const MARK_STRONG = "[--ok-mark:color-mix(in_oklab,var(--ok-ring-color)_15%,var(--foreground))]";
// Under more contrast a ring-colored mark is pulled toward the text color and every 1px mark is
// 2px. The share of the ring color is `--ok-mark-share`: what turns the ring red for an invalid
// value sets it to 100%, so the mark stays red instead of turning almost black.
const MARK_RING =
  "[--ok-mark:var(--ok-ring-color)] contrast-more:[--ok-mark:color-mix(in_oklab,var(--ok-ring-color)_var(--ok-mark-share,15%),var(--foreground))]";
// A text field matches `:focus-visible` on a click too. Foundation turns `--ok-field-mark` clear while
// the pointer is what moves the focus, so a click shows the deeper fill alone and Tab shows the mark.
const MARK_FIELD =
  "[--ok-mark:var(--ok-field-mark,var(--ok-ring-color))] contrast-more:[--ok-mark:var(--ok-field-mark,color-mix(in_oklab,var(--ok-ring-color)_var(--ok-mark-share,15%),var(--foreground)))]";

const SELF_MARK_OUTLINE = "focus-visible:border-(--ok-mark)!";
const SELF_HALO_OUTLINE =
  "focus-visible:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)] focus-visible:outline-offset-0";
const SELF_MARK_SOFT =
  "focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-(--ok-mark) focus-visible:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_9%)] contrast-more:focus-visible:outline-2";
const SELF_HALO_SOFT =
  "focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]";
const SELF_MARK_BARE =
  "focus-visible:shadow-[inset_0_-1px_0_0_var(--ok-mark)] contrast-more:focus-visible:shadow-[inset_0_-2px_0_0_var(--ok-mark)]";
const SELF_HALO_BARE =
  "focus-visible:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)] focus-visible:outline-offset-0";
const WITHIN_MARK_OUTLINE =
  "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:border-(--ok-mark)!";
const WITHIN_HALO_OUTLINE =
  "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)] [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-offset-0";
const WITHIN_MARK_SOFT =
  "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-solid [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-1 [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-offset-2 [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-(--ok-mark) [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_9%)] contrast-more:[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-2";
const WITHIN_HALO_SOFT =
  "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:ring-2 [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:ring-[color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]";
const WITHIN_MARK_BARE =
  "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:shadow-[inset_0_-1px_0_0_var(--ok-mark)] contrast-more:[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:shadow-[inset_0_-2px_0_0_var(--ok-mark)]";
const WITHIN_HALO_BARE =
  "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:border-(--ok-ring-color) [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)] [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:outline-offset-0";
const PART_MARK_OUTLINE = "has-[[data-type]:focus-visible]:border-(--ok-mark)!";
const PART_HALO_OUTLINE =
  "has-[[data-type]:focus-visible]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)] has-[[data-type]:focus-visible]:outline-offset-0";
const PART_MARK_SOFT =
  "has-[[data-type]:focus-visible]:outline-solid has-[[data-type]:focus-visible]:outline-1 has-[[data-type]:focus-visible]:outline-offset-2 has-[[data-type]:focus-visible]:outline-(--ok-mark) has-[[data-type]:focus-visible]:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_9%)] contrast-more:has-[[data-type]:focus-visible]:outline-2";
const PART_HALO_SOFT =
  "has-[[data-type]:focus-visible]:ring-2 has-[[data-type]:focus-visible]:ring-[color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]";
const PART_MARK_BARE =
  "has-[[data-type]:focus-visible]:shadow-[inset_0_-1px_0_0_var(--ok-mark)] contrast-more:has-[[data-type]:focus-visible]:shadow-[inset_0_-2px_0_0_var(--ok-mark)]";
const PART_HALO_BARE =
  "has-[[data-type]:focus-visible]:border-(--ok-ring-color) has-[[data-type]:focus-visible]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)] has-[[data-type]:focus-visible]:outline-offset-0";

const EDITOR_MARK_OUTLINE = "has-[.ProseMirror:focus-visible]:border-(--ok-mark)!";
const EDITOR_HALO_OUTLINE =
  "has-[.ProseMirror:focus-visible]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)] has-[.ProseMirror:focus-visible]:outline-offset-0";
const EDITOR_MARK_SOFT =
  "has-[.ProseMirror:focus-visible]:outline-solid has-[.ProseMirror:focus-visible]:outline-1 has-[.ProseMirror:focus-visible]:outline-offset-2 has-[.ProseMirror:focus-visible]:outline-(--ok-mark) has-[.ProseMirror:focus-visible]:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_9%)] contrast-more:has-[.ProseMirror:focus-visible]:outline-2";
const EDITOR_HALO_SOFT =
  "has-[.ProseMirror:focus-visible]:ring-2 has-[.ProseMirror:focus-visible]:ring-[color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]";
const EDITOR_MARK_BARE =
  "has-[.ProseMirror:focus-visible]:shadow-[inset_0_-1px_0_0_var(--ok-mark)] contrast-more:has-[.ProseMirror:focus-visible]:shadow-[inset_0_-2px_0_0_var(--ok-mark)]";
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
    outline: {
      quiet: join(MARK_STRONG, SELF_MARK_OUTLINE),
      ring: join(MARK_STRONG, SELF_MARK_OUTLINE, SELF_HALO_OUTLINE),
    },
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
    outline: {
      quiet: join(MARK_STRONG, WITHIN_MARK_OUTLINE),
      ring: join(MARK_STRONG, WITHIN_MARK_OUTLINE, WITHIN_HALO_OUTLINE),
    },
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
    outline: {
      quiet: join(MARK_STRONG, EDITOR_MARK_OUTLINE),
      ring: join(MARK_STRONG, EDITOR_MARK_OUTLINE, EDITOR_HALO_OUTLINE),
    },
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
    outline: {
      quiet: join(MARK_STRONG, PART_MARK_OUTLINE),
      ring: join(MARK_STRONG, PART_MARK_OUTLINE, PART_HALO_OUTLINE),
    },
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
 * The keyboard focus of a control (a button, a toggle, a switch, a check, a radio, a segmented item,
 * a day, a menu bar item), in the language of the fields: the same color, and the same weight and
 * offset in each look. A control always shows it; there is no `focusRing` for it.
 *
 * - `outline`: a 2px line in the strong mark color, 2px off the control. A control that has its
 *   own edge takes `CONTROL_FOCUS_EDGED` instead, which strengthens the edge as a field does.
 * - `soft`: a 1px ring in the ring color, 2px off the surface.
 * - `bare`: a 1px line in the ring color, 1px off the control, the lightest that passes 3:1.
 *
 * Under more contrast the `soft` and `bare` lines are 2px, in a color close to the text.
 */
export const CONTROL_FOCUS: Record<FieldVariant, string> = {
  outline: `${MARK_STRONG} focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-(--ok-mark)`,
  soft: `${MARK_RING} focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-(--ok-mark) contrast-more:focus-visible:outline-2`,
  bare: `${MARK_RING} focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-(--ok-mark) contrast-more:focus-visible:outline-2`,
};

/**
 * What a soft control does besides the ring while it has the keyboard focus: its surface lifts a
 * step, the shadow one rung larger. The other looks draw the mark and nothing else.
 */
export const CONTROL_LIFT: Record<FieldVariant, string> = {
  outline: "",
  soft: "focus-visible:shadow-sm",
  bare: "",
};

/** `CONTROL_FOCUS` for a control that has its own edge in the `outline` look: the edge gets stronger. */
export const CONTROL_FOCUS_EDGED: Record<FieldVariant, string> = {
  ...CONTROL_FOCUS,
  outline: `${MARK_STRONG} focus-visible:border-(--ok-mark)! focus-visible:outline-none`,
};

/**
 * `CONTROL_FOCUS` drawn inside the control, for one in a track or a panel that would cut a line
 * outside it: a segmented item, a row of a navigation panel.
 */
export const CONTROL_FOCUS_INSET: Record<FieldVariant, string> = {
  outline: `${MARK_STRONG} focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-(--ok-mark)`,
  soft: `${MARK_RING} focus-visible:outline-1 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-(--ok-mark) contrast-more:focus-visible:outline-2`,
  bare: `${MARK_RING} focus-visible:outline-1 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-(--ok-mark) contrast-more:focus-visible:outline-2 contrast-more:focus-visible:-outline-offset-2`,
};

/** The same as `CONTROL_FOCUS`, for a card that shows it while the control inside it has the focus. */
export const CARD_FOCUS: Record<FieldVariant, string> = {
  outline: `${MARK_STRONG} has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-(--ok-mark)`,
  soft: `${MARK_RING} has-focus-visible:outline-1 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-(--ok-mark) contrast-more:has-focus-visible:outline-2`,
  bare: `${MARK_RING} has-focus-visible:outline-1 has-focus-visible:outline-solid has-focus-visible:outline-offset-1 has-focus-visible:outline-(--ok-mark) contrast-more:has-focus-visible:outline-2`,
};

/**
 * The mark of the box that slides to the focused slot of a Code input, by look. It is always
 * drawn, and it is the same mark as a field's: a 1px border in the strong color over the edge of
 * the slot, a thin ring set 2px off a soft slot, a line under a bare one.
 */
export const FIELD_MARK_SLOT: Record<FieldVariant, string> = {
  outline: `${MARK_STRONG} border border-(--ok-mark)`,
  soft: `${MARK_RING} border-0 outline-1 outline-solid outline-offset-2 outline-(--ok-mark) contrast-more:outline-2`,
  bare: `${MARK_RING} rounded-none border-0 border-b border-(--ok-mark) contrast-more:border-b-2`,
};

// ---- Popups: the list of a select, a menu, a command ----------------------------------------------

// Depth is in the fill: what floats is the lightest layer. In light that is white (`--popover`), and
// in the dark, where a shadow barely shows, a step off the cards it may cover.
const FLOATING_FILL =
  "bg-popover dark:bg-[color-mix(in_oklab,var(--popover),var(--popover-foreground)_6%)]";

/**
 * What a popup wears in each look of the field it opens from: `outline` is the popup's own edge,
 * `soft` has no edge and the floating fill with a larger shadow, `bare` has no edge and no shadow.
 * A popup keeps its drop shadow otherwise: it floats.
 */
export const POPUP_LOOK: Record<FieldVariant, string> = {
  outline: "",
  soft: `border-transparent ${FLOATING_FILL} shadow-lg`,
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
  soft: `border-transparent ${FLOATING_FILL}`,
};
