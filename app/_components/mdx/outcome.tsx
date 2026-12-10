// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext, Fragment, useContext, type ReactNode } from "react";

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

const TOKEN =
  /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null|undefined|NaN|-?Infinity)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;

/**
 * JSON text as colored spans. The colors are the ones the code blocks use (the same GitHub
 * high-contrast pair), set in globals.css by the `json-*` classes. The highlighter of the code
 * blocks runs at build time, so the result of an example, which changes in the browser, is split
 * here with a pattern small enough for the one thing it reads: the output of `JSON.stringify`.
 */
export function JsonText({ text }: { text: string }): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const start = match.index;
    if (start > last) parts.push(text.slice(last, start));
    const [token, string, colon] = match;
    if (string) {
      parts.push(
        <span key={start} className={colon ? "json-key" : "json-string"}>
          {string}
        </span>,
      );
      if (colon) parts.push(colon);
    } else {
      parts.push(
        <span key={start} className="json-literal">
          {token}
        </span>,
      );
    }
    last = start + token.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.map((part, i) => <Fragment key={i}>{part}</Fragment>);
}

// JSON writes any control character as an escape, so the mark is plain text no value is likely to hold.
const BARE = "@@bare:";

/**
 * The text of a reported value, as JSON where JSON can say it and as a bare word where it cannot:
 * `undefined`, `NaN` and `Infinity` stay what they are instead of turning into `null`, a bigint is
 * a number, and a function or a symbol is a string. Every kind of value comes out as something
 * `JsonText` colors.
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
