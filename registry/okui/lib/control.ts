// SPDX-License-Identifier: Apache-2.0

// Class names are written out in full: Tailwind finds classes by reading the source, so a name
// built from pieces would never be generated.
//
// A Field sets `data-invalid` and `data-valid` on its control; outside a Field, `aria-invalid`
// does the same job. The control and its group only style them. The edge is the strong border
// token at rest, which keeps it above 3:1 against the page; under the pointer it moves halfway
// to the text color.

/** The look every text control shares: edge, fill, text, motion and the states of a field. */
export const CONTROL_SURFACE = [
  "ok-text ok-shake text-foreground outline-transparent [--ok-edge:var(--border-strong,var(--border))]",
  "rounded-(--ok-radius-control) border border-(--ok-edge) bg-input/30",
  "transition-[border-color,background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "hover:border-[color-mix(in_oklab,var(--ok-edge)_50%,var(--foreground))]",
  "data-filled:bg-input/50",
  "data-readonly:bg-transparent",
  "data-valid:border-[color:var(--success,var(--ok-edge))]",
  "[&:is([aria-invalid=true],[data-invalid])]:border-destructive [&:is([aria-invalid=true],[data-invalid])]:hover:border-destructive [&:is([aria-invalid=true],[data-invalid])]:[--ok-ring-color:var(--destructive)]",
  "data-disabled:opacity-50 disabled:pointer-events-none",
].join(" ");

/** The same states on a group, read from the control inside it. */
export const GROUP_SURFACE = [
  "ok-text ok-shake ok-focus-ring-group text-foreground outline-transparent [--ok-edge:var(--border-strong,var(--border))]",
  "rounded-(--ok-radius-control) border border-(--ok-edge) bg-input/30",
  "transition-[border-color,background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "hover:border-[color-mix(in_oklab,var(--ok-edge)_50%,var(--foreground))]",
  "has-[[data-filled]]:bg-input/50",
  "has-[[data-readonly]]:bg-transparent",
  "has-[[data-valid]]:border-[color:var(--success,var(--ok-edge))]",
  "has-[[aria-invalid=true],[data-invalid]]:border-destructive has-[[aria-invalid=true],[data-invalid]]:hover:border-destructive has-[[aria-invalid=true],[data-invalid]]:[--ok-ring-color:var(--destructive)]",
  "has-[input:disabled,textarea:disabled]:opacity-50 has-[input:disabled,textarea:disabled]:pointer-events-none",
].join(" ");

/** A control inside a group: the group draws the edge, the fill and the ring. */
export const BARE_CONTROL =
  "min-w-0 flex-1 rounded-none border-0 bg-transparent shadow-none outline-none focus-visible:outline-none";

// What a field that wraps its control does on focus, by variant: the same two states a bare `Input`
// has. `quiet` is the default: the edge takes the ring color and nothing is drawn around it (soft
// and bare keep no edge). `ring` adds the soft halo, and gives a bare field a box to draw it on.
// The focused part is the text control or the trigger inside, so a clear button keeps its own ring.
export const GROUP_FOCUS = {
  outline: {
    quiet:
      "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:border-(--ok-ring-color) [&:has(:is(input,textarea):focus-visible)]:outline-none!",
    ring: "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:border-(--ok-ring-color) [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]",
  },
  soft: {
    quiet:
      "[&:has(:is(input,textarea):focus-visible)]:outline-none! [&:has(:is(input,textarea):focus-visible):not(:has([aria-invalid=true],[data-invalid]))]:border-transparent!",
    ring: "[&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:border-(--ok-ring-color) [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]",
  },
  bare: {
    quiet: "[&:has(:is(input,textarea):focus-visible)]:outline-none!",
    ring: "rounded-(--ok-radius-control) px-2.5 [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:border-(--ok-ring-color) [&:has(:is(input,textarea,[data-slot=select-trigger]):focus-visible)]:[outline:var(--ok-ring-width)_solid_color-mix(in_oklab,var(--ok-ring-color)_25%,transparent)]",
  },
} as const;
