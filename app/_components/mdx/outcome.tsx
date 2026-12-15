// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext, useContext } from "react";

// The Outcome block of a stage shows the value an example holds as the reader changes it. An example
// takes the report function from `useOutcome` and passes it where the component hands a value out,
// such as `onValueChange={outcome}`. The lines that do this end in `// @outcome`: they are left out
// of the source the page prints and copies (`app/_lib/examples.ts`), since a reader's project has
// no such hook. Outside a stage the report is a no-op.
// An example with several fields passes each one's name as the second argument, and the block shows
// them as an object. The second argument of a UI SDK callback is its details, not a name, so only
// a string counts.
export type Report = (value: unknown, name?: unknown) => void;

const noop: Report = () => {};

export const OutcomeContext = createContext<Report>(noop);

export function useOutcome(): Report {
  return useContext(OutcomeContext);
}

// JSON writes any control character as an escape, so the mark is plain text no value is likely to hold.
const BARE = "@@bare:";

/**
 * The text of a reported value, as JSON where JSON can say it and as a bare word where it cannot:
 * `undefined`, `NaN` and `Infinity` stay what they are instead of turning into `null`, a bigint is
 * a number, and a function or a symbol is a string. Every kind of value comes out as something
 * Code colors.
 */
export function formatOutcome(value: unknown): string {
  const text = JSON.stringify(
    value,
    (_key, entry: unknown) => {
      if (entry === undefined) return `${BARE}undefined`;
      if (typeof entry === "number" && !Number.isFinite(entry)) return `${BARE}${entry}`;
      if (typeof entry === "bigint") return `${BARE}${entry}`;
      if (typeof entry === "function" || typeof entry === "symbol") return String(entry);
      return entry;
    },
    2,
  );
  return text.replace(new RegExp(`"${BARE}([^"]*)"`, "g"), "$1");
}
