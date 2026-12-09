// SPDX-License-Identifier: Apache-2.0

/** The numeral systems a field can write digits in. `latin` is the Western 0-9. */
export type Numerals = "latin" | "arabic" | "persian" | "devanagari" | "bengali";

// The code point of the digit zero of each system. Each system is ten code points in a row.
const ZERO: Record<Numerals, number> = {
  latin: 0x30,
  arabic: 0x660,
  persian: 0x6f0,
  devanagari: 0x966,
  bengali: 0x9e6,
};
const ZEROS = Object.values(ZERO);

/** Every digit of every known system written in `system`. A digit is one code unit in all of them,
 * so the text keeps its length and a caret keeps its place. */
export function toNumerals(text: string, system: Numerals): string {
  const target = ZERO[system];
  let out = "";
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    const zero = ZEROS.find((start) => code >= start && code < start + 10);
    out += zero === undefined ? text[index] : String.fromCharCode(target + code - zero);
  }
  return out;
}

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits as Western digits. */
export function toWesternDigits(text: string): string {
  return toNumerals(text, "latin");
}
