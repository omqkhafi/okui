// SPDX-License-Identifier: Apache-2.0
// Server only: reads foundation.css, the one place the tokens of the Micro interactions and Morph
// pages are written.
import { foundationSource } from "./shadows";

/** The value a custom property is given in foundation.css, the one place it is written. */
export function foundationToken(name: string): string {
  const match = new RegExp(`${name.replace(/[-]/g, "\\-")}:\\s*([^;]+);`).exec(foundationSource());
  if (!match) throw new Error(`${name} is not a token of foundation.css`);
  return match[1]!.trim();
}

const EASES = {
  out: ["--ok-ease-out", null],
  "in-out": ["--ok-ease-in-out", null],
  spring: [null, "spring"],
  linear: [null, "linear"],
  none: [null, null],
} as const;

/** What a curve is called in a table: its token, `spring`, `linear`, or nothing. */
export function curveLabel(curve: keyof typeof EASES): { token?: string; word?: string } {
  const [token, word] = EASES[curve];
  return { token: token ?? undefined, word: word ?? undefined };
}
