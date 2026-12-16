// SPDX-License-Identifier: Apache-2.0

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
// edge: the page's sunken surface at rest, a step of the text color's wash under the pointer, and
// the focus mark of `FIELD_FOCUS` (which also deepens the fill) on the keyboard. A valid or invalid
// value tints the fill. `bare` has no box: the text alone. High contrast mode drops fills, so it
// gets a border back. Written out in full so that Tailwind finds each class.

/** The box of a flat text field when the control itself is the box (an Input, a Textarea). */
export const FIELD_BOX: Record<"soft" | "bare", string> = {
  soft: [
    "ok-text ok-shake text-foreground outline-transparent",
    "rounded-(--ok-radius-control) bg-(--ok-surface-sunken) forced-colors:border",
    "transition-[background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
    "hover:bg-linear-to-b hover:from-(--ok-fill-1) hover:to-(--ok-fill-1)",
    "data-valid:bg-success/10",
    "[&:is([aria-invalid=true],[data-invalid])]:bg-destructive/12",
    INVALID_SELF,
    "data-readonly:bg-transparent data-readonly:hover:bg-none data-readonly:focus-visible:bg-transparent",
    "data-disabled:opacity-50 disabled:pointer-events-none",
  ].join(" "),
  bare: [
    "ok-text ok-shake text-foreground outline-transparent bg-transparent",
    "[&:is([aria-invalid=true],[data-invalid])]:text-destructive",
    INVALID_SELF,
    "data-disabled:opacity-50 disabled:pointer-events-none",
  ].join(" "),
};

/** The same states on a group, read from the control inside it. */
export const GROUP_BOX: Record<"soft" | "bare", string> = {
  soft: [
    "ok-text ok-shake text-foreground outline-transparent",
    "rounded-(--ok-radius-control) bg-(--ok-surface-sunken) forced-colors:border",
    "transition-[background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
    "hover:bg-linear-to-b hover:from-(--ok-fill-1) hover:to-(--ok-fill-1)",
    "has-[[data-valid]]:bg-success/10",
    "has-[[aria-invalid=true],[data-invalid]]:bg-destructive/12",
    INVALID_GROUP,
    "has-[[data-readonly]]:bg-transparent has-[[data-readonly]]:hover:bg-none",
    "has-[input:disabled,textarea:disabled]:opacity-50 has-[input:disabled,textarea:disabled]:pointer-events-none",
  ].join(" "),
  bare: [
    "ok-text ok-shake text-foreground outline-transparent bg-transparent",
    "has-[[aria-invalid=true],[data-invalid]]:text-destructive",
    INVALID_GROUP,
    "has-[input:disabled,textarea:disabled]:opacity-50 has-[input:disabled,textarea:disabled]:pointer-events-none",
  ].join(" "),
};

/** A control inside a group: the group draws the edge, the fill and the ring. */
export const BARE_CONTROL =
  "min-w-0 flex-1 rounded-none border-0 bg-transparent shadow-none outline-none focus-visible:outline-none";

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
