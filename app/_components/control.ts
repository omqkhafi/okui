// SPDX-License-Identifier: Apache-2.0
// One look for every small control on the site: header buttons, tabs, copy.
export const CONTROL =
  "ok-focus-ring ok-press ok-hover inline-flex min-h-9 items-center justify-center gap-2 rounded-(--ok-radius-control) border border-border px-3 text-sm whitespace-nowrap";
export const CONTROL_ICON = `${CONTROL} size-9 px-0`;
// A link that looks like a button: the primary one fills, the other has an outline.
export const BUTTON_PRIMARY =
  "ok-focus-ring ok-press inline-flex min-h-10 items-center justify-center gap-2 rounded-(--ok-radius-control) bg-primary px-4 text-sm font-medium text-primary-foreground";
export const BUTTON_OUTLINE = `${CONTROL} min-h-10 px-4 font-medium`;
