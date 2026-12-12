// SPDX-License-Identifier: Apache-2.0

import { toNumerals } from "@/lib/okui/digits";
import { countriesByDial, type Country } from "@/lib/okui/countries";

/** What the person typed, read as a number of one country. */
export type PhoneRead = {
  country: Country;
  /** The digits of the national number: no calling code, no trunk prefix, no spaces. */
  digits: string;
  /** How many digits of the text were taken off the front: a calling code, a `00`, a trunk prefix. A
   * caret that was after them moves back by as many. */
  lead: number;
  /** A `+` or `00` that has not yet become a calling code (`+9`, `+97`). It is shown as typed, so the
   * next digit can finish the code. Empty when there is none. */
  pending: string;
};

/** How many digits a pending calling code may have before it is taken for a number. */
const PENDING_MAX = 4;

/** The digits of a text, with every digit of every numeral system written as a Western one. */
export const digitsOf = (text: string): string => toNumerals(text, "latin").replace(/\D/g, "");

/** The most digits a national number of the country has. */
export const maxDigits = (country: Country): number => country.lengths[1];

/**
 * Reads what was typed or pasted. A `+` or `00` in front is an international number: its calling
 * code is taken off, and when it is another country's, that country is the one the number is read
 * for. Otherwise the digits are national, and the trunk prefix (the `0` of `0512345678`) is dropped
 * once there is a digit after it. The digits are held to the most the country has.
 *
 * `among` are the countries the number may belong to. A calling code that is none of theirs is not
 * taken for one.
 */
export function readNumber(text: string, current: Country, among: readonly Country[]): PhoneRead {
  const written = toNumerals(text, "latin").trim();
  const plus = written.startsWith("+");
  const zeros = !plus && written.startsWith("00");
  let digits = digitsOf(written);
  if (plus || zeros) {
    if (zeros) digits = digits.slice(2);
    const found = countriesByDial(digits, among);
    const first = found[0];
    if (first) {
      const country = found.includes(current) ? current : first;
      return finish(country, digits.slice(first.dial.length), (zeros ? 2 : 0) + first.dial.length);
    }
    // No code yet, but one may still come.
    if (digits.length < PENDING_MAX && /^\+?\d*$/.test(written.replace(/^00/, "+"))) {
      return {
        country: current,
        digits: "",
        lead: 0,
        pending: plus ? `+${digits}` : `00${digits}`,
      };
    }
  }
  return finish(current, digits, 0);
}

function finish(country: Country, digits: string, lead: number): PhoneRead {
  const { trunk } = country;
  const trunked = Boolean(trunk && digits.length > trunk.length && digits.startsWith(trunk!));
  const kept = trunked ? digits.slice(trunk!.length) : digits;
  return {
    country,
    digits: kept.slice(0, maxDigits(country)),
    lead: lead + (trunked ? trunk!.length : 0),
    pending: "",
  };
}

/** The digits written in groups by a template, where `#` is a digit and the rest is written as it
 * is. A character of the template is written only when a digit follows it, so a space is not left
 * hanging while the person types. Digits beyond the template follow as they are. */
export function formatNational(digits: string, template?: string | false): string {
  if (!template) return digits;
  let out = "";
  let used = 0;
  for (const char of template) {
    if (used >= digits.length) break;
    if (char === "#") out += digits[used++];
    else out += char;
  }
  return out + digits.slice(used);
}

/** Where the caret goes in a formatted number so that `before` digits are in front of it. */
export function caretAfter(formatted: string, before: number): number {
  if (before <= 0) return 0;
  let seen = 0;
  for (let index = 0; index < formatted.length; index++) {
    if (/\d/.test(formatted[index]!) && ++seen === before) return index + 1;
  }
  return formatted.length;
}

/** The number with its calling code and no spaces: `+966512345678`. Empty when there are no digits. */
export const toE164 = (country: Country, digits: string): string =>
  digits ? `+${country.dial}${digits}` : "";

/** `"length"` when the digits are too few or too many for the country, else `null`. A field with
 * nothing in it has no problem: whether it is required is for `required`. */
export function phoneProblem(country: Country, digits: string, pending = ""): "length" | null {
  if (!digits && !pending) return null;
  const [min, max] = country.lengths;
  return digits.length < min || digits.length > max ? "length" : null;
}

/** The link that dials the number. */
export const telHref = (country: Country, digits: string): string =>
  `tel:+${country.dial}${digits}`;

/** The link that opens a chat with the number in WhatsApp. */
export const whatsappHref = (country: Country, digits: string): string =>
  `https://wa.me/${country.dial}${digits}`;
