// SPDX-License-Identifier: Apache-2.0

import { toNumerals } from "@/lib/okui/digits";

/** What a number field takes. */
export type NumberRules = {
  /** The most digits after the point. `undefined` is as many as a number holds; `0` is whole numbers. */
  decimals?: number;
  /** Whether a minus sign is taken. */
  negative: boolean;
};

/** A number as it is typed, split into its parts. */
export type NumberParts = { negative: boolean; whole: string; point: boolean; fraction: string };

/** The most digits before the point: past it a number is no longer exact. */
const MAX_WHOLE = 15;
const MAX_FRACTION = 15;

const POINTS = new Set([".", "٫"]);

/**
 * What a text holds of a number: the digits, one point (`.` or the Arabic `٫`), and a minus in
 * front. Every digit of any numeral system is a Western one, and the rest is dropped, which takes
 * away the thousands separators, `,` and the Arabic `٬`, and a pasted currency or unit with them.
 * A `,` is a thousands separator and never a point.
 */
export function partsOf(text: string, rules: NumberRules): NumberParts {
  const written = toNumerals(text, "latin").replace(/−/g, "-");
  const negative = rules.negative && /^\s*-/.test(written);
  let whole = "";
  let fraction = "";
  let point = false;
  for (const char of written) {
    if (char >= "0" && char <= "9") {
      if (point) fraction += char;
      else whole += char;
    } else if (POINTS.has(char) && !point && rules.decimals !== 0) {
      point = true;
    }
  }
  whole = whole.replace(/^0+(?=\d)/, "").slice(0, MAX_WHOLE);
  fraction = fraction.slice(0, rules.decimals ?? MAX_FRACTION);
  return { negative, whole, point, fraction };
}

const groupDigits = (whole: string) => whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** The text a field shows for these parts. A lone point is `0.`, and the thousands are grouped. */
export function textOf(parts: NumberParts, grouping: boolean): string {
  const sign = parts.negative ? "-" : "";
  const whole = parts.whole || (parts.point ? "0" : "");
  return sign + (grouping ? groupDigits(whole) : whole) + (parts.point ? `.${parts.fraction}` : "");
}

/** The number the parts are, or `null` while there is none yet: nothing, `-`, or `.`. */
export function valueOfParts(parts: NumberParts): number | null {
  if (parts.whole === "" && parts.fraction === "") return null;
  const value = Number(
    `${parts.negative ? "-" : ""}${parts.whole || "0"}${parts.fraction ? `.${parts.fraction}` : ""}`,
  );
  return Number.isFinite(value) ? value : null;
}

/** The number a text holds. */
export const valueOfText = (text: string, rules: NumberRules): number | null =>
  valueOfParts(partsOf(text, rules));

/** How many digits there are after the point of a number. */
export function decimalsOf(value: number): number {
  const text = String(value);
  const exponent = /e-(\d+)$/.exec(text);
  if (exponent) return Number(exponent[1]) + (text.split("e")[0]!.split(".")[1]?.length ?? 0);
  return text.split(".")[1]?.length ?? 0;
}

/** The text for a number. `fixed` writes every decimal place there is room for, so `2` is `2.00`
 * where there are two. */
export function formatNumber(
  value: number | null,
  { decimals, fixed, grouping }: { decimals?: number; fixed?: boolean; grouping: boolean },
): string {
  if (value === null || !Number.isFinite(value)) return "";
  const plain = new Intl.NumberFormat("en-US", {
    useGrouping: false,
    minimumFractionDigits: fixed && decimals !== undefined ? decimals : 0,
    maximumFractionDigits: decimals ?? 20,
  }).format(value);
  if (!grouping) return plain;
  const [whole = "", fraction] = plain.split(".");
  const sign = whole.startsWith("-") ? "-" : "";
  return (
    sign + groupDigits(whole.replace("-", "")) + (fraction === undefined ? "" : `.${fraction}`)
  );
}

/** The number held to its limits. */
export function clampNumber(value: number, min?: number, max?: number): number {
  let next = value;
  if (max !== undefined && next > max) next = max;
  if (min !== undefined && next < min) next = min;
  return next;
}

/** The number a step away: `direction` is `1` or `-1`, and `times` a larger step (ten with Page
 * Up). Sums like 0.1 + 0.2 are kept to the digits the two numbers have. A field with nothing in it
 * steps from zero. */
export function stepNumber(
  current: number | null,
  direction: 1 | -1,
  step: number,
  { min, max, times = 1 }: { min?: number; max?: number; times?: number },
): number {
  const base = current ?? 0;
  const places = Math.min(20, Math.max(decimalsOf(step), decimalsOf(base)));
  const next = Number((base + direction * step * times).toFixed(places));
  return clampNumber(next, min, max);
}

/** Where the caret goes in the text so that `after` digits and points follow it. The text may have
 * gained a leading zero or a separator, so the caret is counted from the end, which does not move. */
export function caretFromEnd(text: string, after: number): number {
  let seen = 0;
  for (let index = text.length - 1; index >= 0; index--) {
    if (seen === after) return index + 1;
    if (/[\d.]/.test(text[index]!)) seen++;
  }
  return 0;
}

/** How many digits and points of a raw text there are from `from` on. */
export function significantAfter(raw: string, from: number): number {
  return (toNumerals(raw.slice(from), "latin").match(/[\d.٫]/g) ?? []).length;
}

/** The symbol of a currency in a language, and whether it is written before the number. */
export function currencyOf(
  code: string,
  locale: string,
): { symbol: string; before: boolean; decimals: number } {
  try {
    const format = new Intl.NumberFormat(locale, { style: "currency", currency: code });
    const parts = format.formatToParts(1);
    const symbol = parts.find((part) => part.type === "currency")?.value ?? code;
    const before =
      parts.findIndex((part) => part.type === "currency") <
      parts.findIndex((part) => part.type === "integer");
    return { symbol, before, decimals: format.resolvedOptions().maximumFractionDigits ?? 2 };
  } catch {
    return { symbol: code, before: true, decimals: 2 };
  }
}
