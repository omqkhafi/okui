// SPDX-License-Identifier: Apache-2.0
// The components that are planned but not written. One list for the sidebar, the home page and the
// components index. Names are product strings, so each has an Arabic form. It is empty while
// nothing is waiting, and then all three show nothing: no heading, no empty list. The next stage
// of components adds its entries here again.
import type { Locale } from "./locale";

export const PLANNED: readonly { id: string; en: string; ar: string }[] = [];

export function plannedItems(locale: Locale, list: typeof PLANNED = PLANNED) {
  return list.map((item) => ({ id: item.id, title: item[locale] }));
}
