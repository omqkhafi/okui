// SPDX-License-Identifier: Apache-2.0
// The tokens of the theme tokens page, in its groups. The page and its Markdown form read the same list.

export const TOKEN_GROUPS = {
  surfaces: [
    "background",
    "foreground",
    "card",
    "popover",
    "secondary",
    "muted",
    "muted-foreground",
    "accent",
  ],
  actions: ["primary", "primary-foreground"],
  lines: ["border", "border-strong", "input", "ring"],
  status: ["success", "warning", "info", "danger"],
  charts: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"],
  sidebar: ["sidebar", "sidebar-primary"],
} as const;

export type TokenGroup = keyof typeof TOKEN_GROUPS;
