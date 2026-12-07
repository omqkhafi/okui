// SPDX-License-Identifier: Apache-2.0

export const en = {
  loading: "Loading",
  done: "Done",
  tryAgain: "Try again",
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

export const ar: Messages = {
  loading: "جارٍ التحميل",
  done: "تم",
  tryAgain: "حاول مرة أخرى",
};

export type Locale = "ar" | "en";

export function resolveLocale(lang?: string | null): Locale {
  return lang?.trim().toLowerCase().startsWith("ar") ? "ar" : "en";
}

export function resolveMessages(lang?: string | null): Messages {
  return resolveLocale(lang) === "ar" ? ar : en;
}
