// SPDX-License-Identifier: Apache-2.0

export const en = {
  loading: "Loading",
  done: "Done",
  tryAgain: "Try again",
  confirmByPerson: "A person must confirm this action",
  iconButtonNeedsLabel: "An icon-only Button needs an aria-label.",
  groupNeedsLabel: "A ButtonGroup needs an aria-label or aria-labelledby.",
  clear: "Clear",
  controlNeedsLabel: "An Input or Textarea needs a visible label or an aria-label.",
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

export const ar: Messages = {
  loading: "جارٍ التحميل",
  done: "تم",
  tryAgain: "حاول مرة أخرى",
  confirmByPerson: "يجب أن يؤكد شخص هذا الإجراء",
  iconButtonNeedsLabel: "يحتاج الزر الذي يحوي أيقونة فقط إلى aria-label.",
  groupNeedsLabel: "تحتاج مجموعة الأزرار إلى aria-label أو aria-labelledby.",
  clear: "مسح",
  controlNeedsLabel: "يحتاج حقل الإدخال أو منطقة النص إلى تسمية ظاهرة أو aria-label.",
};

export type Locale = "ar" | "en";

export function resolveLocale(lang?: string | null): Locale {
  return lang?.trim().toLowerCase().startsWith("ar") ? "ar" : "en";
}

export function resolveMessages(lang?: string | null): Messages {
  return resolveLocale(lang) === "ar" ? ar : en;
}
