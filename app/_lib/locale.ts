// SPDX-License-Identifier: Apache-2.0
import type { Locale } from "@/lib/okui/messages";

export type { Locale };
export const LOCALES: readonly Locale[] = ["en", "ar"];
export const DEFAULT_LOCALE: Locale = "en";
export const DIRECTION: Record<Locale, "ltr" | "rtl"> = { en: "ltr", ar: "rtl" };

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function otherLocale(locale: Locale): Locale {
  return locale === "ar" ? "en" : "ar";
}

// Arabic only when the browser clearly prefers it: Arabic has a higher quality value than
// English, or English is not listed at all. A tie, or no usable header, gives the default.
export function preferredLocale(acceptLanguage: string | null | undefined): Locale {
  const quality: Record<Locale, number> = { en: 0, ar: 0 };
  for (const part of (acceptLanguage ?? "").split(",")) {
    const [tag = "", ...params] = part.trim().split(";");
    const primary = tag.trim().toLowerCase().split("-")[0] ?? "";
    if (!isLocale(primary)) continue;
    const q = params.map((p) => /^\s*q\s*=\s*([\d.]+)\s*$/i.exec(p)?.[1]).find(Boolean);
    const value = q === undefined ? 1 : Number(q);
    if (Number.isFinite(value)) quality[primary] = Math.max(quality[primary], value);
  }
  return quality.ar > quality.en ? "ar" : DEFAULT_LOCALE;
}

// Prefixes a site-internal path ("/docs/installation") with the locale. Anything else is left alone.
export function localePath(locale: Locale, path: string): string {
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/r/")) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

// The same page in another locale: swaps the first path segment.
export function switchLocalePath(pathname: string, to: Locale): string {
  const [, first, ...rest] = pathname.split("/");
  const tail = first && isLocale(first) ? rest : [first, ...rest].filter(Boolean);
  return `/${[to, ...tail].join("/")}`;
}
