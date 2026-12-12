// SPDX-License-Identifier: Apache-2.0

/** A rule a password may be held to: one of the common ones, or your own. */
export type PasswordRule =
  | "length"
  | "lower"
  | "upper"
  | "number"
  | "symbol"
  | { label: string; test: (password: string) => boolean };

export type Strength = 0 | 1 | 2 | 3 | 4;

const LOWER = /[a-z]/;
const UPPER = /[A-Z]/;
const NUMBER = /\d/;
// Anything that is not a letter or a digit, a letter of any alphabet included.
const SYMBOL = /[^\p{L}\p{N}]/u;

/** How many kinds of character a password has: lowercase, uppercase, digits, symbols. */
export function classesOf(password: string): number {
  return [LOWER, UPPER, NUMBER, SYMBOL].filter((kind) => kind.test(password)).length;
}

/**
 * How strong a password is, `0` when there is none, then `1` weak to `4` strong. It counts length
 * and the kinds of character, and nothing else: there is no list of common passwords, so a long
 * well-known one still scores. A password of one repeated character is never above weak.
 */
export function strengthOf(password: string): Strength {
  const length = [...password].length;
  if (length === 0) return 0;
  if (new Set(password).size === 1) return 1;
  const classes = classesOf(password);
  let score = 0;
  if (length >= 8) score++;
  if (length >= 12) score++;
  if (classes >= 2) score++;
  if (classes >= 3 && length >= 10) score++;
  return Math.max(1, Math.min(4, score)) as Strength;
}

/** Whether a password follows a rule. `minLength` is the length the `"length"` rule asks for. */
export function followsRule(rule: PasswordRule, password: string, minLength: number): boolean {
  if (typeof rule === "object") return rule.test(password);
  switch (rule) {
    case "length":
      return [...password].length >= minLength;
    case "lower":
      return LOWER.test(password);
    case "upper":
      return UPPER.test(password);
    case "number":
      return NUMBER.test(password);
    case "symbol":
      return SYMBOL.test(password);
  }
}

// Without the letters and digits that look alike: l, I, O, 0, 1.
const SETS = {
  lower: "abcdefghijkmnopqrstuvwxyz",
  upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
  number: "23456789",
  symbol: "!@#$%^&*-_=+?",
};

// A number below `max` with no bias: the rest of the range that does not divide evenly is thrown
// away rather than folded back in.
function below(max: number): number {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0]! >= limit);
  return buffer[0]! % max;
}

/** A random password with at least one character of each kind, drawn with `crypto`. */
export function randomPassword({
  length = 16,
  symbols = true,
}: { length?: number; symbols?: boolean } = {}): string {
  const sets = [SETS.lower, SETS.upper, SETS.number, ...(symbols ? [SETS.symbol] : [])];
  const size = Math.min(128, Math.max(sets.length, Math.floor(length)));
  const all = sets.join("");
  const picked = sets.map((set) => set[below(set.length)]!);
  while (picked.length < size) picked.push(all[below(all.length)]!);
  for (let index = picked.length - 1; index > 0; index--) {
    const other = below(index + 1);
    [picked[index], picked[other]] = [picked[other]!, picked[index]!];
  }
  return picked.join("");
}
