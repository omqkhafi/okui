// SPDX-License-Identifier: Apache-2.0
// The stage-1 components that are planned but not written. One list for the sidebar, the home
// page and the components index. Names are product strings, so each has an Arabic form.
import type { Locale } from "./locale";

export const PLANNED: readonly { id: string; en: string; ar: string }[] = [
  { id: "button", en: "Button", ar: "الزر" },
  { id: "label", en: "Label", ar: "التسمية" },
  { id: "input", en: "Input", ar: "حقل الإدخال" },
  { id: "textarea", en: "Textarea", ar: "منطقة النص" },
  { id: "field", en: "Field", ar: "الحقل" },
  { id: "checkbox", en: "Checkbox", ar: "خانة الاختيار" },
  { id: "radio-group", en: "Radio Group", ar: "مجموعة الاختيار" },
  { id: "switch", en: "Switch", ar: "المفتاح" },
  { id: "toggle", en: "Toggle", ar: "زر التبديل" },
  { id: "separator", en: "Separator", ar: "الفاصل" },
  { id: "badge", en: "Badge", ar: "الشارة" },
  { id: "avatar", en: "Avatar", ar: "الصورة الرمزية" },
  { id: "card", en: "Card", ar: "البطاقة" },
  { id: "skeleton", en: "Skeleton", ar: "الهيكل التحميلي" },
  { id: "loader", en: "Loader", ar: "مؤشر التحميل" },
  { id: "tooltip", en: "Tooltip", ar: "التلميح" },
];

export function plannedItems(locale: Locale) {
  return PLANNED.map((item) => ({ id: item.id, title: item[locale] }));
}
