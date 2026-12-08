// SPDX-License-Identifier: Apache-2.0
// The stage-1 components that are planned but not written. One list for the sidebar, the home
// page and the components index. Names are product strings, so each has an Arabic form.
import type { Locale } from "./locale";

export const PLANNED: readonly { id: string; en: string; ar: string }[] = [
  { id: "tooltip", en: "Tooltip", ar: "التلميح" },
];

export function plannedItems(locale: Locale) {
  return PLANNED.map((item) => ({ id: item.id, title: item[locale] }));
}
