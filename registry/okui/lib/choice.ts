// SPDX-License-Identifier: Apache-2.0

// The look of a Checkbox and a Radio, and the parts a Switch shares with them, kept apart from `control.ts` so that a page with an Input
// does not carry class strings it never uses. Class names are written out in full: Tailwind finds
// classes by reading the source, so a name built from pieces would never be generated.

/** A choice size from the tokens, set on a control or on a group whose items inherit it. */
export const CHOICE_SIZE = {
  sm: "[--ok-choice-size:var(--ok-choice-size-sm)]",
  default: "[--ok-choice-size:var(--ok-choice-size-md)]",
  lg: "[--ok-choice-size:var(--ok-choice-size-lg)]",
} as const;

/**
 * The press target of a choice control: an invisible layer centered on it and never smaller than
 * the hit minimum, 24 px or 44 px on a coarse pointer. `100%` resolves per axis, so one rule fits
 * a square box and a wide track. The control must be `relative`.
 */
export const CHOICE_HIT = [
  "after:absolute after:content-[''] after:size-(--hit) after:inset-[calc((100%-var(--hit))/2)]",
  "after:[--hit:max(100%,var(--ok-control-xs))] pointer-coarse:after:[--hit:max(100%,var(--ok-hit-min))]",
].join(" ");

/** The invalid look, from the control's own `aria-invalid` or from a Field around it. */
export const CHOICE_INVALID = [
  "[&:is([aria-invalid=true],[data-invalid])]:border-destructive in-data-invalid:border-destructive",
  "[&:is([aria-invalid=true],[data-invalid])]:shadow-[0_0_0_1px_var(--destructive)] in-data-invalid:shadow-[0_0_0_1px_var(--destructive)]",
  "[&:is([aria-invalid=true],[data-invalid])]:[--ok-ring-color:var(--destructive)] [&:is([aria-invalid=true],[data-invalid])]:[--ok-mark-share:100%] in-data-invalid:[--ok-ring-color:var(--destructive)] in-data-invalid:[--ok-mark-share:100%]",
].join(" ");

/**
 * What a disabled control looks like. It takes no pointer events, so a press reaches its label or
 * its parent, which is where `useBlockedPress` listens.
 */
export const CHOICE_DISABLED = "data-disabled:pointer-events-none data-disabled:opacity-50";

/**
 * The box of a Checkbox or a Radio: a flat fill with no edge (a transparent border keeps its
 * size, and under more contrast the edge comes back), states, press, nudge and a hit area of at least
 * 24 px (44 px on a coarse pointer) around a box that stays compact. The size is the inherited
 * `--ok-choice-size`, or the default one. Read-only keeps full contrast, and keeps no hover or
 * press, since it will not change.
 */
export const CHOICE_SURFACE = [
  "ok-press ok-nudge relative inline-flex shrink-0 items-center justify-center",
  "size-(--ok-choice-size,var(--ok-choice-size-md)) [--ok-press-scale:var(--ok-press-scale-choice)]",
  "[--ok-edge:var(--border-strong,var(--border))] border border-transparent bg-foreground/45 outline-transparent contrast-more:border-(--ok-edge)",
  "transition-[transform,background-color,border-color,box-shadow] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  CHOICE_HIT,
  "data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary",
  "not-data-readonly:hover:bg-foreground/55",
  "not-data-readonly:data-checked:hover:bg-primary/90 not-data-readonly:data-indeterminate:hover:bg-primary/90",
  "not-data-readonly:data-checked:hover:border-primary/90 not-data-readonly:data-indeterminate:hover:border-primary/90",
  CHOICE_INVALID,
  "data-readonly:active:transform-none!",
  CHOICE_DISABLED,
].join(" ");
