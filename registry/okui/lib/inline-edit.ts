// SPDX-License-Identifier: Apache-2.0

import { toNumerals, type Numerals } from "@/lib/okui/digits";
import type { Messages } from "@/lib/okui/messages";

/** The rules a draft is held to before it is saved. A message from `validate` wins over the rest. */
export type InlineEditRules = {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  /** A pattern the whole text must match. A string is read as a regular expression. */
  pattern?: RegExp | string;
  /** Returns the problem in words, or nothing when the text is fine. */
  validate?: (next: string) => string | null | undefined;
};

/** What a text goes through before it is checked and saved. */
export type InlineEditNormalize = { trim?: boolean; numerals?: Numerals | false };

/** Trims the text and writes its digits in one numeral system, as the options say. */
export function normalizeInlineText(text: string, { trim = true, numerals }: InlineEditNormalize) {
  const written = numerals ? toNumerals(text, numerals) : text;
  return trim ? written.trim() : written;
}

function matches(pattern: RegExp | string, text: string) {
  // A string is anchored, as the `pattern` attribute of an input is: the whole text must match. A
  // RegExp is used as written, without the flags that make `test` remember where it stopped.
  const expression =
    typeof pattern === "string"
      ? new RegExp(`^(?:${pattern})$`, "u")
      : new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ""));
  return expression.test(text);
}

/**
 * The first problem a text has, in words, or `null` when it is fine. An empty text is a problem
 * only when `required` says so, and the length and the pattern are not asked of an empty text, as
 * a browser does not ask them of an empty field.
 */
export function inlineEditProblem(
  text: string,
  rules: InlineEditRules,
  messages: Pick<Messages, "fieldErrors">,
): string | null {
  const custom = rules.validate?.(text);
  if (custom) return custom;
  const errors = messages.fieldErrors;
  if (text.length === 0) return rules.required ? errors.valueMissing.text : null;
  // Length is counted in characters a person sees, not in UTF-16 units, so an emoji is one.
  const length = Array.from(text).length;
  if (rules.minLength !== undefined && length < rules.minLength) {
    return errors.tooShort(rules.minLength);
  }
  if (rules.maxLength !== undefined && length > rules.maxLength) {
    return errors.tooLong(rules.maxLength);
  }
  if (rules.pattern !== undefined) {
    try {
      if (!matches(rules.pattern, text)) return errors.patternMismatch();
    } catch {
      // A pattern that is not a valid expression cannot refuse anything.
    }
  }
  return null;
}

/** Whether a value is a promise, or anything else a caller can wait for. */
export const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as { then?: unknown } | null | undefined)?.then === "function";

/** What a failed save says: the message of the error when it has one, else `fallback`. */
export function saveFailureMessage(error: unknown, fallback: string): string {
  if (typeof error === "string" && error.trim()) return error;
  const message = (error as { message?: unknown } | null | undefined)?.message;
  return typeof message === "string" && message.trim() ? message : fallback;
}
