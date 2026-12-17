// SPDX-License-Identifier: Apache-2.0

import type { FieldVariant } from "@/hooks/okui/use-field-look";
import { FIELD_FOCUS } from "@/lib/okui/look-maps";

// Class names are written out in full: Tailwind finds classes by reading the source, so a name
// built from pieces would never be generated.
//
// A Field sets `data-invalid` and `data-valid` on its control; outside a Field, `aria-invalid`
// does the same job. The control and its group only style them. The edge is the strong border
// token at rest, which keeps it above 3:1 against the page; under the pointer it moves halfway
// to the text color.

// What an invalid value does to the focus mark, on the control itself and on a group around it: the
// ring turns red and the mark is at full strength. Written once, and every surface below uses it.
const INVALID_SELF =
  "[&:is([aria-invalid=true],[data-invalid])]:[--ok-ring-color:var(--destructive)] [&:is([aria-invalid=true],[data-invalid])]:[--ok-mark-share:100%]";
const INVALID_GROUP =
  "has-[[aria-invalid=true],[data-invalid]]:[--ok-ring-color:var(--destructive)] has-[[aria-invalid=true],[data-invalid]]:[--ok-mark-share:100%]";

/** The look every text control shares: edge, fill, text, motion and the states of a field. */
export const CONTROL_SURFACE = [
  "ok-text ok-shake text-foreground outline-transparent [--ok-edge:var(--border-strong,var(--border))]",
  "rounded-(--ok-radius-control) border border-(--ok-edge) bg-input/30",
  "transition-[border-color,background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "hover:border-[color-mix(in_oklab,var(--ok-edge)_50%,var(--foreground))]",
  "data-filled:bg-input/50",
  "data-readonly:bg-transparent",
  "data-valid:border-[color:var(--success,var(--ok-edge))]",
  "[&:is([aria-invalid=true],[data-invalid])]:border-destructive [&:is([aria-invalid=true],[data-invalid])]:hover:border-destructive",
  INVALID_SELF,
  "data-disabled:opacity-50 disabled:pointer-events-none",
].join(" ");

/** The same states on a group, read from the control inside it. */
export const GROUP_SURFACE = [
  "ok-text ok-shake text-foreground outline-transparent [--ok-edge:var(--border-strong,var(--border))]",
  "rounded-(--ok-radius-control) border border-(--ok-edge) bg-input/30",
  "transition-[border-color,background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "hover:border-[color-mix(in_oklab,var(--ok-edge)_50%,var(--foreground))]",
  "has-[[data-filled]]:bg-input/50",
  "has-[[data-readonly]]:bg-transparent",
  "has-[[data-valid]]:border-[color:var(--success,var(--ok-edge))]",
  "has-[[aria-invalid=true],[data-invalid]]:border-destructive has-[[aria-invalid=true],[data-invalid]]:hover:border-destructive",
  INVALID_GROUP,
  "has-[input:disabled,textarea:disabled]:opacity-50 has-[input:disabled,textarea:disabled]:pointer-events-none",
].join(" ");

// ---- The flat text field ------------------------------------------------------------------------
//
// Input, Textarea and Input group are drawn in one style with two variants. `soft` is a fill and no
// edge: a wash of the text color at rest (`--ok-fill-2`), one step more under the pointer
// (`--ok-fill-3`), and the focus mark of `FIELD_FOCUS` (which also deepens the fill) on the keyboard.
// A wash, not the sunken surface, so one field reads the same on the page, a card and a popup
// (layer rules 3 and 4 of docs/design-system.md). A valid or invalid
// value tints the fill. `bare` has no box: the text alone. High contrast mode drops fills, so it
// gets a border back. Written out in full so that Tailwind finds each class.

// What keeps a bare field from drawing a box it was never given. Two things painted one on focus and
// on a filled value, though no class asked for them:
//   - the browser's own focus outline. `outline-transparent` only sets its color, and the user agent
//     sheet turns on `outline-style: auto` for `:focus-visible`, which Chromium draws as a rounded
//     white and dark ring whatever the color. The style is what has to be `none`.
//   - the fill a browser paints on an autofilled value. It is held off by a transition too long to
//     end, which leaves the field's own transparent fill showing.
// High contrast mode drops fills and shadows, so a bare field keeps a plain border there to stay
// findable; every other mode has none.
const BARE_NO_BOX = "outline-none forced-colors:border ok-bare-autofill";

/** The box of a flat text field when the control itself is the box (an Input, a Textarea). */
export const FIELD_BOX: Record<"soft" | "bare", string> = {
  soft: [
    "ok-text ok-shake text-foreground outline-transparent",
    "rounded-(--ok-radius-control) bg-(--ok-fill-2) forced-colors:border",
    "transition-[background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
    "hover:bg-(--ok-fill-3)",
    "data-valid:bg-success/10 data-valid:hover:bg-success/15",
    "[&:is([aria-invalid=true],[data-invalid])]:bg-destructive/12 [&:is([aria-invalid=true],[data-invalid])]:hover:bg-destructive/16",
    INVALID_SELF,
    "data-readonly:bg-transparent data-readonly:hover:bg-transparent data-readonly:focus-visible:bg-transparent",
    "data-disabled:opacity-50 disabled:pointer-events-none",
  ].join(" "),
  bare: [
    "ok-text ok-shake text-foreground bg-transparent",
    BARE_NO_BOX,
    "[&:is([aria-invalid=true],[data-invalid])]:text-destructive",
    INVALID_SELF,
    "data-disabled:opacity-50 disabled:pointer-events-none",
  ].join(" "),
};

/** The same states on a group, read from the control inside it. */
export const GROUP_BOX: Record<"soft" | "bare", string> = {
  soft: [
    "ok-text ok-shake text-foreground outline-transparent",
    "rounded-(--ok-radius-control) bg-(--ok-fill-2) forced-colors:border",
    "transition-[background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
    "hover:bg-(--ok-fill-3)",
    "has-[[data-valid]]:bg-success/10 has-[[data-valid]]:hover:bg-success/15",
    "has-[[aria-invalid=true],[data-invalid]]:bg-destructive/12 has-[[aria-invalid=true],[data-invalid]]:hover:bg-destructive/16",
    INVALID_GROUP,
    "has-[[data-readonly]]:bg-transparent has-[[data-readonly]]:hover:bg-transparent",
    "has-[input:disabled,textarea:disabled]:opacity-50 has-[input:disabled,textarea:disabled]:pointer-events-none",
  ].join(" "),
  bare: [
    "ok-text ok-shake text-foreground bg-transparent",
    BARE_NO_BOX,
    "has-[[aria-invalid=true],[data-invalid]]:text-destructive",
    INVALID_GROUP,
    "has-[input:disabled,textarea:disabled]:opacity-50 has-[input:disabled,textarea:disabled]:pointer-events-none",
  ].join(" "),
};

/** A control inside a group: the group draws the edge, the fill and the ring. */
export const BARE_CONTROL =
  "min-w-0 flex-1 rounded-none border-0 bg-transparent shadow-none outline-none focus-visible:outline-none";

// ---- The focus of a bare text field --------------------------------------------------------------
//
// A bare field is the text alone, and while it has the keyboard focus it is still the caret alone: no
// fill, no edge, no line (`FIELD_FOCUS` in look-maps.ts holds no bare mark). Two props bring a mark
// back, and only on a bare field:
//   - `focusLine`  a thin line under the text, in the mark color: 1px, 2px under more contrast.
//   - `focusRing`  a rounded box with its inline padding and the soft halo (look-maps.ts).
// Use plain `bare` only where the place itself shows the text is editable (a title in an editor, a
// cell of a grid being edited). Anywhere else the caret is the only sign that the field has the focus,
// and a person who does not see it is lost: give it `focusLine`, `focusRing`, or use `soft`.

/** The line under a bare field's text by where the focus lands, as `FIELD_FOCUS` names them. */
export const FOCUS_LINE = {
  self: "focus-visible:shadow-[inset_0_-1px_0_0_var(--ok-mark)] contrast-more:focus-visible:shadow-[inset_0_-2px_0_0_var(--ok-mark)]",
  within:
    "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:shadow-[inset_0_-1px_0_0_var(--ok-mark)] contrast-more:[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:shadow-[inset_0_-2px_0_0_var(--ok-mark)]",
  part: "has-[[data-type]:focus-visible]:shadow-[inset_0_-1px_0_0_var(--ok-mark)] contrast-more:has-[[data-type]:focus-visible]:shadow-[inset_0_-2px_0_0_var(--ok-mark)]",
  editor:
    "has-[.ProseMirror:focus-visible]:shadow-[inset_0_-1px_0_0_var(--ok-mark)] contrast-more:has-[.ProseMirror:focus-visible]:shadow-[inset_0_-2px_0_0_var(--ok-mark)]",
} as const;

/**
 * What a text field does on keyboard focus: `FIELD_FOCUS` for its look and `focusRing`, and, for a
 * bare field with `focusLine`, the line under the text. Every field reads its focus here, so the rule
 * is written once. `focusLine` means nothing on `soft` and `outline`, which always draw their mark.
 */
export function fieldFocus(
  structure: keyof typeof FOCUS_LINE,
  variant: FieldVariant,
  { focusRing = false, focusLine = false }: { focusRing?: boolean; focusLine?: boolean } = {},
): string {
  const mark = FIELD_FOCUS[structure][variant][focusRing ? "ring" : "quiet"];
  return variant === "bare" && focusLine ? `${mark} ${FOCUS_LINE[structure]}` : mark;
}

export type ControlSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

type ControlBundle = Record<"height" | "px" | "gap" | "icon" | "text", string>;

/**
 * What a control of a size is made of, read from the `--ok-control-*` tokens: its height, side
 * padding, the gap before an icon, the icon, and the text with its line. Written in full per size so
 * Tailwind finds each class.
 */
const CONTROL_SIZE: Record<ControlSize, ControlBundle> = {
  xs: {
    height: "h-(--ok-control-xs)",
    px: "px-(--ok-control-xs-px)",
    gap: "gap-(--ok-control-xs-gap)",
    icon: "[&_svg:not([class*='size-'])]:size-(--ok-control-xs-icon)",
    text: "text-(length:--ok-control-xs-text) leading-(--ok-control-xs-leading)",
  },
  sm: {
    height: "h-(--ok-control-sm)",
    px: "px-(--ok-control-sm-px)",
    gap: "gap-(--ok-control-sm-gap)",
    icon: "[&_svg:not([class*='size-'])]:size-(--ok-control-sm-icon)",
    text: "text-(length:--ok-control-sm-text) leading-(--ok-control-sm-leading)",
  },
  md: {
    height: "h-(--ok-control-md)",
    px: "px-(--ok-control-md-px)",
    gap: "gap-(--ok-control-md-gap)",
    icon: "[&_svg:not([class*='size-'])]:size-(--ok-control-md-icon)",
    text: "text-(length:--ok-control-md-text) leading-(--ok-control-md-leading)",
  },
  lg: {
    height: "h-(--ok-control-lg)",
    px: "px-(--ok-control-lg-px)",
    gap: "gap-(--ok-control-lg-gap)",
    icon: "[&_svg:not([class*='size-'])]:size-(--ok-control-lg-icon)",
    text: "text-(length:--ok-control-lg-text) leading-(--ok-control-lg-leading)",
  },
  xl: {
    height: "h-(--ok-control-xl)",
    px: "px-(--ok-control-xl-px)",
    gap: "gap-(--ok-control-xl-gap)",
    icon: "[&_svg:not([class*='size-'])]:size-(--ok-control-xl-icon)",
    text: "text-(length:--ok-control-xl-text) leading-(--ok-control-xl-leading)",
  },
  "2xl": {
    height: "h-(--ok-control-2xl)",
    px: "px-(--ok-control-2xl-px)",
    gap: "gap-(--ok-control-2xl-gap)",
    icon: "[&_svg:not([class*='size-'])]:size-(--ok-control-2xl-icon)",
    text: "text-(length:--ok-control-2xl-text) leading-(--ok-control-2xl-leading)",
  },
};

/** The class bundle of a control size. */
export function controlSize(size: ControlSize) {
  return CONTROL_SIZE[size];
}

/**
 * The `size` a Button takes for each rung of the ladder: the one with text, and the square one with
 * an icon alone. A part built on a Button reads its rung's pair here, so the two never drift.
 */
export const BUTTON_SIZE = {
  xs: { text: "xs", icon: "icon-xs" },
  sm: { text: "sm", icon: "icon-sm" },
  md: { text: "default", icon: "icon" },
  lg: { text: "lg", icon: "icon-lg" },
  xl: { text: "xl", icon: "icon-xl" },
  "2xl": { text: "2xl", icon: "icon-2xl" },
} as const satisfies Record<ControlSize, { text: string; icon: string }>;

const LADDER: readonly ControlSize[] = ["xs", "sm", "md", "lg", "xl", "2xl"];

/** The control size of a field's `size` prop, where `default` is `md`. */
export function fieldStep(
  size: "xs" | "sm" | "default" | "lg" | "xl" | "2xl" | undefined,
): ControlSize {
  return size === undefined || size === "default" ? "md" : size;
}

/**
 * The control size `steps` rungs below `size` on the ladder, held at `xs`. The parts inside a field
 * (a chip, a stepper, a reveal button, a country trigger) are two sizes below it, so each sits with
 * the same room around it at every size: a `md` field (32px) holds an `xs` part (24px).
 */
export function controlBelow(size: ControlSize, steps = 2): ControlSize {
  return LADDER[Math.max(0, LADDER.indexOf(size) - steps)]!;
}

// ---- Chips inside a field ------------------------------------------------------------------------
//
// A chip (a tag, a mention, a chosen value of a multiple select) is sized from the field it sits in:
// the field's height less `--ok-chip-room` above and below, so it is centered with the same space on
// both sides and the field is never taller than its token for one row of chips. Its text is one step
// under the field's. Its corners are the field's less that space (`rounded-inner`), and a remove
// button inside it keeps `--ok-chip-edge` more. The numbers are the `--ok-chip-*` tokens of
// foundation.css; the class names are written out in full so Tailwind finds each one.

type ChipBundle = Record<"height" | "text" | "remove", string>;

const CHIP_SIZE: Record<ControlSize, ChipBundle> = {
  xs: {
    height: "h-(--ok-chip-xs)",
    text: "text-(length:--ok-chip-xs-text) leading-(--ok-chip-xs-leading)",
    remove: "size-[calc(var(--ok-chip-xs)-var(--ok-chip-edge)*2)]",
  },
  sm: {
    height: "h-(--ok-chip-sm)",
    text: "text-(length:--ok-chip-sm-text) leading-(--ok-chip-sm-leading)",
    remove: "size-[calc(var(--ok-chip-sm)-var(--ok-chip-edge)*2)]",
  },
  md: {
    height: "h-(--ok-chip-md)",
    text: "text-(length:--ok-chip-md-text) leading-(--ok-chip-md-leading)",
    remove: "size-[calc(var(--ok-chip-md)-var(--ok-chip-edge)*2)]",
  },
  lg: {
    height: "h-(--ok-chip-lg)",
    text: "text-(length:--ok-chip-lg-text) leading-(--ok-chip-lg-leading)",
    remove: "size-[calc(var(--ok-chip-lg)-var(--ok-chip-edge)*2)]",
  },
  xl: {
    height: "h-(--ok-chip-xl)",
    text: "text-(length:--ok-chip-xl-text) leading-(--ok-chip-xl-leading)",
    remove: "size-[calc(var(--ok-chip-xl)-var(--ok-chip-edge)*2)]",
  },
  "2xl": {
    height: "h-(--ok-chip-2xl)",
    text: "text-(length:--ok-chip-2xl-text) leading-(--ok-chip-2xl-leading)",
    remove: "size-[calc(var(--ok-chip-2xl)-var(--ok-chip-edge)*2)]",
  },
};

/**
 * The classes of a chip in a field of a control size: its height, its text, and the side of its remove
 * button (the chip less `--ok-chip-edge` at each side). Pair it with `CHIP_BOX` and `CHIP_REMOVE_BOX`.
 */
export function chipSize(size: ControlSize) {
  return CHIP_SIZE[size];
}

/** What every chip shares: the radius of the field less the room around it (layer rule 8). */
export const CHIP_BOX =
  "rounded-inner [--ok-radius-outer:var(--ok-radius-control)] [--ok-inset:var(--ok-chip-room)]";

/** The corner of a chip's remove button: the chip's less the edge it keeps. */
export const CHIP_REMOVE_BOX =
  "rounded-inner [--ok-inset:calc(var(--ok-chip-room)+var(--ok-chip-edge))]";

// ---- The rows of an open list --------------------------------------------------------------------
//
// The rows of a list a field opens sit on the row ladder (`--ok-row-sm` 28px, `-md` 32px, `-lg` 36px)
// and follow the field's size: `xs` and `sm` read the first rung, `lg` and above the last. A row's
// text and icon are those of the control size of its rung.

export type RowSize = "sm" | "md" | "lg";

const ROW_OF: Record<ControlSize, RowSize> = {
  xs: "sm",
  sm: "sm",
  md: "md",
  lg: "lg",
  xl: "lg",
  "2xl": "lg",
};

const ROW_SIZE: Record<RowSize, string> = {
  sm: "min-h-(--ok-row-sm)",
  md: "min-h-(--ok-row-md)",
  lg: "min-h-(--ok-row-lg)",
};

/** The row rung of a control size, and the classes of a row at it: its height, text, gap and icon. */
export function rowSize(size: ControlSize) {
  const rung = ROW_OF[size];
  const { px, gap, icon, text } = controlSize(rung);
  return { rung, height: ROW_SIZE[rung], px, gap, icon, text };
}

/**
 * A row of an open list. It rounds by what is left of the list's corner (`rounded-inner`, from the two
 * numbers `LIST_BODY` sets), a highlight is a fill step and the chosen row steps one deeper with its
 * label at weight 500. The check that marks it is the row's `ItemIndicator`; the fill and the weight
 * only agree with it, and a chosen row is never an inverted block (layer rule 6).
 */
export const LIST_ROW = [
  "ok-text relative flex cursor-default items-center rounded-inner text-start outline-none select-none",
  "data-highlighted:bg-(--ok-fill-2) data-highlighted:text-foreground",
  "data-selected:bg-(--ok-fill-1) data-selected:font-medium data-selected:data-highlighted:bg-(--ok-fill-3)",
  "data-disabled:opacity-(--ok-disabled-opacity) forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText]",
].join(" ");

// ---- The open list of a field --------------------------------------------------------------------
//
// What a field opens (a Select, a tag field's suggestions, a mention list) is the overlay level of the
// layer rules, the same surface as a Popover whatever the variant of the field: the float surface under
// exactly `shadow-lg`, the hairline of an overlay (`--ok-edge-overlay`, clear in light and a faint line
// in dark), the edge `ok-edge-contrast` gives back under more contrast, and the popup layer. Padding
// and the corner the rows round by are set on the body.

/** The panel of an open list. A sheet fills the width and loses its lower corners. */
export const LIST_SURFACE = [
  "group/popup ok-popup ok-text ok-edge-contrast z-(--ok-z-popup) pointer-events-auto m-0 max-h-(--available-height) max-w-(--ok-popup-max-width)",
  "rounded-(--ok-radius-surface) border border-(--ok-edge-overlay) bg-(--ok-surface-float) text-popover-foreground shadow-lg whitespace-normal",
  "data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[env(safe-area-inset-bottom)]",
].join(" ");

/** The scrolling body of an open list: the rows sit `--ok-space-stack-xs` in from the panel's edge. */
export const LIST_BODY =
  "p-(--ok-space-stack-xs) [--ok-radius-outer:var(--ok-radius-surface)] [--ok-inset:var(--ok-space-stack-xs)]";
