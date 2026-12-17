// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { relative } from "node:path";

import { classUses, type ClassUse } from "./classes";
import { shippedFiles, shippedRoot } from "./files";

// What the design-system ratchets read (docs/design-system.md has the rules). Each ratchet counts the
// uses that break one rule in each shipped file and compares the counts with an ALLOWED list that
// matches today's code. This file holds the readers they share; each test file holds its own list.

/** Shipped TypeScript, as a path relative to registry/okui. Generated icon modules draw no classes. */
export function shippedSources(): string[] {
  return shippedFiles().filter((file) => /\.tsx?$/.test(file) && !file.includes("/lib/icons/"));
}

export const relShipped = (file: string) => relative(shippedRoot, file).replaceAll("\\", "/");

export type Use = ClassUse & { file: string };

let cache: Use[] | undefined;
/** Every class token of every shipped source. Read once for all the ratchets of a run. */
export function allUses(): Use[] {
  cache ??= shippedSources().flatMap((file) =>
    classUses(readFileSync(file, "utf8")).map((use) => ({ ...use, file: relShipped(file) })),
  );
  return cache;
}

// A string such as "a[href]" or "input[type=range]" is a selector, not a class: an arbitrary value
// is a utility name, a dash and a bracket (`w-[3px]`), a color with an opacity (`bg-foreground/[0.04]`)
// or an arbitrary property (`[outline-offset:2px]`, `[--ok-x:1rem]`).
const VALUE = /^[a-z][a-z0-9-]*-\[(.+)\](\/.+)?$/;
const OPACITY = /^[a-z][a-z0-9-]*\/\[(.+)\]$/;
const PROPERTY = /^\[(-{0,2}[a-z][a-z0-9-]*):(.+)\]$/;

export type Arbitrary = { property?: string; body: string; family: string };

export function arbitrary(use: ClassUse): Arbitrary | undefined {
  const { utility } = use;
  const prop = PROPERTY.exec(utility);
  if (prop) return { property: prop[1], body: prop[2]!, family: `[${prop[1]}]` };
  const value = VALUE.exec(utility) ?? OPACITY.exec(utility);
  if (value) return { body: value[1]!, family: utility.slice(0, utility.indexOf("[")) };
  return undefined;
}

// Operands of a calc() that are tokens: a variable, with a fallback that is one too, and a number
// without a unit. Any length, percentage or keyword in it is a value of its own.
function tokensOnly(expression: string): boolean {
  let rest = expression.replace(/_/g, "");
  let before: string;
  do {
    before = rest;
    rest = rest.replace(/var\(--[a-z0-9-]+(?:,[^(),]*)?\)/g, "0");
  } while (rest !== before);
  rest = rest.replace(/\b(calc|min|max|clamp)\(/g, "(");
  return /^[\d.+\-*/(),]*$/.test(rest);
}

const SYSTEM_COLORS =
  /^(Canvas|CanvasText|LinkText|VisitedText|ActiveText|ButtonFace|ButtonText|ButtonBorder|Field|FieldText|Highlight|HighlightText|SelectedItem|SelectedItemText|Mark|MarkText|GrayText|AccentColor|AccentColorText)$/;

/** Why a bracket value is allowed, or undefined when it is a value of its own. Rule 1. */
export function allowedArbitrary(use: ClassUse, found: Arbitrary): string | undefined {
  const { body, property } = found;
  if (use.utility.startsWith("transition-[") && /^[a-z-]+(,[a-z-]+)*$/.test(body))
    return "transition property list";
  if (/^calc\(.+\)$/.test(body) && tokensOnly(body) && /var\(/.test(body)) return "calc of tokens";
  if (/env\(safe-area-[a-z-]+\)/.test(body)) return "safe area";
  if (use.variants.includes("forced-colors") && SYSTEM_COLORS.test(body)) return "system color";
  // A custom property takes a token from a class: the only way to scope one to a state or a size.
  if (property?.startsWith("--") && tokensOnly(body) && /var\(/.test(body)) return "token assigned";
  return undefined;
}

// ---------------------------------------------------------------------------------------------
// The scale: each rule is the shape of one utility that a token or a step of the scale replaces.

/** The kind of a bracket value, which the arbitrary-values ratchet lists its files by. */
export function arbitraryKind(found: Arbitrary): string {
  if (found.property?.startsWith("--")) return "component-var";
  if (found.property) return "css-property";
  const family = found.family.replace(/[-/]$/, "");
  if (/^(text|leading|font|tracking)$/.test(family)) return "type";
  if (family === "content") return "content";
  if (/^(rounded(-[a-z]+)?|shadow|ring|outline|outline-offset)$/.test(family)) return "shape";
  if (/^(bg|border|fill|stroke|from|to|via|accent|caret|decoration)(-[a-z]+)?$/.test(family))
    return "color";
  return "size";
}

export type ScaleRule = {
  rule: string;
  designRule: number;
  fix: string;
  match: (use: ClassUse) => boolean;
};

const notAllowedForm = (use: ClassUse) => {
  const found = arbitrary(use);
  return !found || allowedArbitrary(use, found) === undefined;
};

export const SCALE_RULES: ScaleRule[] = [
  {
    rule: "duration",
    designRule: 9,
    fix: "duration-(--ok-dur-*)",
    match: (use) => /^duration-([1-9]\d*|\[.+\])$/.test(use.utility) && notAllowedForm(use),
  },
  {
    rule: "ease",
    designRule: 9,
    fix: "ease-(--ok-ease-*)",
    match: (use) => /^ease-(in|out|in-out|linear|\[.+\])$/.test(use.utility) && notAllowedForm(use),
  },
  {
    rule: "z-index",
    designRule: 10,
    fix: "z-(--ok-z-*)",
    match: (use) => /^z-(\d+|\[.+\])$/.test(use.utility) && notAllowedForm(use),
  },
  {
    rule: "opacity",
    designRule: 8,
    fix: "opacity-(--ok-disabled-opacity)",
    match: (use) => /^opacity-(40|60)$/.test(use.utility),
  },
  {
    rule: "radius",
    designRule: 11,
    fix: "the control or surface radius token, or rounded-inner",
    // A lone word is a name ("rounded" is an icon family), not a class.
    match: (use) =>
      /^rounded(-(s|e|t|b|ss|se|es|ee))?(-(sm|md|lg))?$/.test(use.utility) &&
      !(use.lone && use.utility === "rounded"),
  },
  {
    rule: "shadow",
    designRule: 6,
    fix: "shadow-md, shadow-lg or shadow-xl",
    match: (use) =>
      /^shadow(-(2xs|xs|sm|2xl|inner|inset|pressed|\[.+\]))?$/.test(use.utility) &&
      !(use.lone && use.utility === "shadow"),
  },
  {
    rule: "text-size",
    designRule: 12,
    fix: "a step of the type scale",
    match: (use) => /^text-\[.+\]$/.test(use.utility) && notAllowedForm(use),
  },
  {
    rule: "leading",
    designRule: 12,
    fix: "the leading of the type step (and ok-text for Arabic)",
    match: (use) => /^leading-\[.+\]$/.test(use.utility) && notAllowedForm(use),
  },
  {
    rule: "control-height",
    designRule: 2,
    fix: "the height of the control bundle (lib/control.ts)",
    match: (use) => /^h-(6|7|8|9|10|11|12)$/.test(use.utility),
  },
];

// ---------------------------------------------------------------------------------------------
// The ratchet: the same three claims for every list.

export type Allowed = { file: string; rule: string; count: number; reason: string };
export type Finding = { file: string; rule: string; line: number; text: string };

/** One reason for a set of files, each with how many uses it has today. */
export function listed(rule: string, reason: string, files: Record<string, number>): Allowed[] {
  return Object.entries(files).map(([file, count]) => ({ file, rule, count, reason }));
}

/**
 * The file and rule pairs that have more uses than the list allows, each with every use of the pair,
 * since a count cannot say which one is the new one.
 */
export function overAllowance(found: Finding[], allowed: Allowed[]): string[] {
  const room = new Map(allowed.map((entry) => [`${entry.file}\u0000${entry.rule}`, entry.count]));
  const by = new Map<string, Finding[]>();
  for (const finding of found) {
    const key = `${finding.file}\u0000${finding.rule}`;
    by.set(key, [...(by.get(key) ?? []), finding]);
  }
  return [...by]
    .filter(([key, list]) => list.length > (room.get(key) ?? 0))
    .map(([key, list]) => {
      const where = list.map((finding) => `${finding.line} ${finding.text}`).join("; ");
      return `${list[0]!.rule} ${list[0]!.file}: ${list.length} found, ${room.get(key) ?? 0} allowed (${where})`;
    });
}

/**
 * Registers the tests of a ratchet in the current describe: a use that is not allowed fails, an entry
 * that lists more than the file has fails until it is lowered, and an entry must name a shipped file
 * once and say why.
 */
export function ratchet(found: Finding[], allowed: Allowed[], rules?: readonly string[]) {
  const count = (file: string, rule: string) =>
    found.filter((finding) => finding.file === file && finding.rule === rule).length;

  test("every use is in the allow-list, by file and rule", () => {
    expect(overAllowance(found, allowed)).toEqual([]);
  });

  test("an entry still has the uses it lists, so the list only shrinks", () => {
    const stale = allowed
      .filter((entry) => count(entry.file, entry.rule) < entry.count)
      .map(
        (entry) =>
          `${entry.file} ${entry.rule}: lists ${entry.count}, found ${count(entry.file, entry.rule)}`,
      );
    expect(stale).toEqual([]);
  });

  test("every entry names a shipped file and a rule of this test, once, and gives a reason", () => {
    const names = new Set(shippedFiles().map(relShipped));
    const seen = new Set<string>();
    for (const entry of allowed) {
      const id = `${entry.file}:${entry.rule}`;
      expect({ id, exists: names.has(entry.file) }).toEqual({ id, exists: true });
      if (rules) expect({ id, known: rules.includes(entry.rule) }).toEqual({ id, known: true });
      expect({ id, repeated: seen.has(id) }).toEqual({ id, repeated: false });
      expect({ id, count: entry.count > 0 }).toEqual({ id, count: true });
      expect({ id, reason: entry.reason.length >= 40 }).toEqual({ id, reason: true });
      seen.add(id);
    }
  });
}

// ---------------------------------------------------------------------------------------------
// The findings of each ratchet, from a list of class uses (the shipped tree, or a fixture).

/** Rule 1: bracket values outside the allowed forms. A use a scale rule owns is counted there. */
export function arbitraryFindings(uses: Use[]): Finding[] {
  return uses.flatMap((use) => {
    const found = arbitrary(use);
    if (!found || allowedArbitrary(use, found) || SCALE_RULES.some((rule) => rule.match(use)))
      return [];
    return [{ file: use.file, rule: arbitraryKind(found), line: use.line, text: use.token }];
  });
}

export const ARBITRARY_KINDS = [
  "component-var",
  "css-property",
  "size",
  "shape",
  "color",
  "type",
  "content",
] as const;

/** Rules 2, 6, 8, 9, 10, 11 and 12: a raw utility where the scale has a token or a step. */
export function scaleFindings(uses: Use[]): Finding[] {
  return uses.flatMap((use) =>
    SCALE_RULES.filter((rule) => rule.match(use)).map((rule) => ({
      file: use.file,
      rule: rule.rule,
      line: use.line,
      text: `${use.token} (rule ${rule.designRule}: use ${rule.fix})`,
    })),
  );
}

/** A source string as the uses of one shipped file, for a fixture. */
export function usesOf(source: string, file = "components/fixture.tsx"): Use[] {
  return classUses(source).map((use) => ({ ...use, file }));
}
