// SPDX-License-Identifier: Apache-2.0
// One look for every small control on the site: header buttons, tabs, copy.
// The icon button does not add px-0 over the text button's px-3: Tailwind orders px-3 after px-0, so
// the padding won and squeezed the icon. The two share this base and set their own padding.
const CONTROL_BASE =
  "ok-focus-ring ok-press ok-hover inline-flex min-h-9 items-center justify-center gap-2 rounded-(--ok-radius-control) border border-border text-sm whitespace-nowrap";
export const CONTROL = `${CONTROL_BASE} px-3`;
export const CONTROL_ICON = `${CONTROL_BASE} size-9`;
// A link that looks like a button: the primary one fills, the other has an outline.
export const BUTTON_PRIMARY =
  "ok-focus-ring ok-press inline-flex min-h-10 items-center justify-center gap-2 rounded-(--ok-radius-control) bg-primary px-4 text-sm font-medium text-primary-foreground";
export const BUTTON_OUTLINE = `${CONTROL} min-h-10 px-4 font-medium`;
