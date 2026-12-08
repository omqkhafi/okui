// SPDX-License-Identifier: Apache-2.0

// The look of a Checkbox and a Radio, kept apart from `control.ts` so that a page with an Input
// does not carry class strings it never uses. Class names are written out in full: Tailwind finds
// classes by reading the source, so a name built from pieces would never be generated.

/** A choice size from the tokens, set on a control or on a group whose items inherit it. */
export const CHOICE_SIZE = {
  sm: "[--ok-choice-size:var(--ok-choice-size-sm)]",
  default: "[--ok-choice-size:var(--ok-choice-size-md)]",
  lg: "[--ok-choice-size:var(--ok-choice-size-lg)]",
} as const;

/**
 * The box of a Checkbox or a Radio: edge, fill, states, press, nudge and a hit area of at least
 * 24 px (44 px on a coarse pointer) around a box that stays compact. The size is the inherited
 * `--ok-choice-size`, or the default one. Read-only keeps full contrast, and keeps no hover or
 * press, since it will not change.
 */
export const CHOICE_SURFACE = [
  "ok-press ok-nudge ok-focus-ring relative inline-flex shrink-0 items-center justify-center",
  "size-(--ok-choice-size,var(--ok-choice-size-md)) [--ok-press-scale:var(--ok-press-scale-choice)]",
  "[--ok-edge:var(--border-strong,var(--border))] border border-(--ok-edge) bg-input/30 outline-transparent",
  "transition-[transform,background-color,border-color,box-shadow] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  // The press target, centered on the box and never smaller than the hit minimum.
  "after:absolute after:content-[''] after:size-(--hit) after:inset-[calc((100%-var(--hit))/2)]",
  "after:[--hit:max(100%,var(--ok-control-xs))] pointer-coarse:after:[--hit:max(100%,var(--ok-hit-min))]",
  "data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary",
  "not-data-readonly:hover:border-[color-mix(in_oklab,var(--ok-edge)_50%,var(--foreground))]",
  "not-data-readonly:data-checked:hover:bg-primary/90 not-data-readonly:data-indeterminate:hover:bg-primary/90",
  "not-data-readonly:data-checked:hover:border-primary/90 not-data-readonly:data-indeterminate:hover:border-primary/90",
  "[&:is([aria-invalid=true],[data-invalid])]:border-destructive in-data-invalid:border-destructive",
  "[&:is([aria-invalid=true],[data-invalid])]:shadow-[0_0_0_1px_var(--destructive)] in-data-invalid:shadow-[0_0_0_1px_var(--destructive)]",
  "[&:is([aria-invalid=true],[data-invalid])]:[--ok-ring-color:var(--destructive)] in-data-invalid:[--ok-ring-color:var(--destructive)]",
  "data-readonly:active:transform-none!",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
].join(" ");
