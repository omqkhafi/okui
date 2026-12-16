// SPDX-License-Identifier: Apache-2.0
// The ladders the page draws, in the names each component spells them. One list, so the page and the
// spec read the same sizes.

export const LANGS = ["en", "ar"] as const;
export type Lang = (typeof LANGS)[number];

export const SIZES = [
  { name: "xs", token: "xs", button: "xs", icon: "icon-xs", field: "xs" },
  { name: "sm", token: "sm", button: "sm", icon: "icon-sm", field: "sm" },
  { name: "md", token: "md", button: "default", icon: "icon", field: "default" },
  { name: "lg", token: "lg", button: "lg", icon: "icon-lg", field: "lg" },
  { name: "xl", token: "xl", button: "xl", icon: "icon-xl", field: "xl" },
  { name: "2xl", token: "2xl", button: "2xl", icon: "icon-2xl", field: "2xl" },
] as const;
export type Size = (typeof SIZES)[number];

/** Badge has four sizes, and `--ok-badge-*` holds the four heights. */
export const BADGE_SIZES = [
  { name: "sm", token: "sm", badge: "sm" },
  { name: "md", token: "md", badge: "default" },
  { name: "lg", token: "lg", badge: "lg" },
  { name: "xl", token: "xl", badge: "xl" },
] as const;
