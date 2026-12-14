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
  "[&:is([aria-invalid=true],[data-invalid])]:border-destructive [&:is([aria-invalid=true],[data-invalid])]:hover:border-destructive [&:is([aria-invalid=true],[data-invalid])]:[--ok-ring-color:var(--destructive)] [&:is([aria-invalid=true],[data-invalid])]:[--ok-mark-share:100%]",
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
  "has-[[aria-invalid=true],[data-invalid]]:border-destructive has-[[aria-invalid=true],[data-invalid]]:hover:border-destructive has-[[aria-invalid=true],[data-invalid]]:[--ok-ring-color:var(--destructive)] has-[[aria-invalid=true],[data-invalid]]:[--ok-mark-share:100%]",
  "has-[input:disabled,textarea:disabled]:opacity-50 has-[input:disabled,textarea:disabled]:pointer-events-none",
].join(" ");

/** A control inside a group: the group draws the edge, the fill and the ring. */
export const BARE_CONTROL =
  "min-w-0 flex-1 rounded-none border-0 bg-transparent shadow-none outline-none focus-visible:outline-none";
