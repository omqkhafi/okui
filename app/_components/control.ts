// SPDX-License-Identifier: Apache-2.0
// One look for every small control on the site: header buttons, tabs, copy.
// The icon button does not add px-0 over the text button's px-3: Tailwind orders px-3 after px-0, so
// the padding won and squeezed the icon. The two share this base and set their own padding.
const CONTROL_BASE =
  "ok-focus-ring ok-press ok-hover inline-flex min-h-9 items-center justify-center gap-2 rounded-(--ok-radius-control) border border-(--control-edge,var(--border)) bg-(--control-fill,transparent) text-sm whitespace-nowrap";
export const CONTROL = `${CONTROL_BASE} px-3`;
export const CONTROL_ICON = `${CONTROL_BASE} size-9`;
// A link that looks like a button: the primary one fills, the other has an outline.
export const BUTTON_PRIMARY =
  "ok-focus-ring ok-press inline-flex min-h-10 items-center justify-center gap-2 rounded-(--ok-radius-control) bg-primary px-4 text-sm font-medium text-primary-foreground";
export const BUTTON_OUTLINE = `${CONTROL} min-h-10 px-4 font-medium`;
// The header's own controls: no outline, because the island around them is the outline. They take
// the radius of a control, which the header sets from the shape and radius of the preview settings.
const HEADER_BASE =
  "ok-focus-ring ok-press ok-hover inline-flex min-h-9 items-center justify-center gap-2 rounded-(--ok-radius-control) text-sm whitespace-nowrap text-muted-foreground hover:text-foreground";
export const HEADER_BUTTON = `${HEADER_BASE} px-3`;
export const HEADER_ICON = `${HEADER_BASE} size-9`;
// Search in the header: a quiet filled field that reads as the place to type. It takes
// the field variant chosen in the preview settings: soft is filled, bare is neither.
export const HEADER_SEARCH =
  "ok-focus-ring ok-press inline-flex min-h-9 items-center gap-2 rounded-(--ok-radius-control) border border-border bg-muted/60 ps-3 pe-1.5 text-sm whitespace-nowrap text-muted-foreground hover:border-border-strong hover:text-foreground in-data-[look-variant=soft]:border-transparent in-data-[look-variant=soft]:bg-muted in-data-[look-variant=bare]:border-transparent in-data-[look-variant=bare]:bg-transparent";
