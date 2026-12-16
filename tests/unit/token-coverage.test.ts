// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import { listed, ratchet, type Finding } from "./helpers/design-rules";
import {
  foundationTokens,
  namePattern,
  styleTokens,
  tokenUses,
  tokenUsesOf,
} from "./helpers/tokens";

// The two halves of the token contract of docs/design-system.md, read from every shipped file (the
// style files with the CSS parser, TypeScript as text without its comments):
//
// 1. Every `--ok-*` a shipped file reads (`var(--ok-x)`, `h-(--ok-x)`, a name in a map) is declared
//    in a style file, or by the same file (`[--ok-x:1rem]`, a style object's `"--ok-x"` key,
//    `setProperty`). A read that is neither sits in READS: an input that is set from outside, or by
//    another file, and the list only shrinks.
// 2. Every token foundation.css declares is read by some shipped file, or is in PUBLIC (the system's
//    API, which nothing shipped reads yet; the entry is removed when a component adopts it) or in
//    UNUSED (read by nothing at all, which can only shrink).
//
// A name written with `${…}` is a pattern (`--ok-control-${size}-px`): it reads every token of that
// shape. PROVES: the two sets above agree, for what the reader can see. CANNOT PROVE: that a token
// is read by the page that installs a component (the docs site and a user's CSS read tokens too,
// which is why PUBLIC exists), that a name built from pieces at run time is not misspelled, or that a
// value is right.

const SET_ELSEWHERE =
  "An input the file reads and another shipped file sets: a class map, a hook or the component it is built on. The setter and the reader should say so with one token declared in the style file.";
const USER_INPUT =
  "An input for the page's own CSS, read with a fallback and declared nowhere on purpose (--ok-series-1 to -5, --ok-slider-handle). It is documented, not a token of the system.";

const READS = [
  ...listed("undeclared-read", USER_INPUT, {
    "components/chart-projection.tsx": 1,
    "components/chart-reference.tsx": 1,
    "components/chart-trend.tsx": 1,
    "lib/chart-core.ts": 1,
    "components/slider-strip.tsx": 1,
  }),
  ...listed("undeclared-read", SET_ELSEWHERE, {
    "components/avatar.tsx": 1,
    "components/badge-animated.tsx": 1,
    "components/field.tsx": 2,
    "components/hold-button.tsx": 2,
    "components/input.tsx": 1,
    "components/morph-select.tsx": 1,
    "components/toolbar.tsx": 1,
    "lib/control.ts": 1,
    "lib/look-maps.ts": 1,
    "lib/micro.ts": 1,
    "styles/foundation.css": 11,
  }),
];

const PUBLIC: { match: string; reason: string }[] = [
  {
    match: "--ok-fill-*",
    reason:
      "The fill steps 1 to 4 and the strong fill (rule 4), for a project's own parts and for components as they are reviewed.",
  },
  {
    match: "--ok-surface-modal",
    reason:
      "The modal level of the layer rules (a dialog, a drawer): `--popover`, and in dark a step lighter than a card and one less than an overlay. Dialog and Drawer take it when they move to the flat style.",
  },
  {
    match: "--ok-radius-inner",
    reason:
      "The radius of a thing set into a surface (layer rule 8) at the default outer radius and inset, for a project's own CSS. `rounded-inner` writes the same formula in place, so a part's own --ok-radius-outer and --ok-inset are read.",
  },
  {
    match: "--ok-edge-overlay",
    reason:
      "The dark-mode hairline of an overlay and a modal (layer rule 7): clear in light, a faint line of the text color in dark. Each overlay takes it when it moves to the flat style.",
  },
  {
    match: "--ok-space-stack-*",
    reason:
      "Space between the things stacked in a surface, by step. Components take them as they are reviewed.",
  },
  {
    match: "--ok-z-*",
    reason:
      "The layers (raised, sticky, float, overlay, popup, toast) that replace a raw z-index (rule 10).",
  },
  {
    match: "--ok-dur-*",
    reason:
      "The base durations (instant, fast, base, slow, slower) the use-named durations are measured against (rule 9).",
  },
  {
    match: "--ok-ease-drawer",
    reason: "A curve of the motion scale (rule 9) that a project's own drawer or sheet can use.",
  },
  {
    match: "--ok-dark",
    reason:
      "1 in a dark mode and 0 in a light one, so a calc() can pick a value by mode. Nothing shipped reads it since Segmented moved to the fill steps; a project's own CSS can.",
  },
  {
    match: "--ok-font-heading",
    reason: "The font a project gives its headings; it follows the sans font until it is set.",
  },
];

const UNUSED = [
  ...listed(
    "unused",
    "Declared on :root, .dark and .light and read by nothing since the soft field stopped lifting its fill on focus. Delete it with the three looks in the cleanup PR.",
    { "styles/foundation.css": 1 },
  ),
];
const UNUSED_NAMES = ["--ok-lift-a"];

const uses = tokenUses();
const declaredInStyles = styleTokens(uses);
const foundation = foundationTokens(uses);

function undeclaredReads(): Finding[] {
  const declaredBy = new Map<string, Set<string>>();
  for (const use of uses) {
    if (use.kind !== "declare") continue;
    declaredBy.set(use.file, (declaredBy.get(use.file) ?? new Set()).add(use.name));
  }
  const found = new Map<string, Finding>();
  for (const use of uses) {
    if (use.kind !== "read") continue;
    const pattern = namePattern(use.name);
    const names = [...declaredInStyles, ...(declaredBy.get(use.file) ?? [])];
    if (names.some((name) => pattern.test(name))) continue;
    found.set(`${use.file}\u0000${use.name}`, {
      file: use.file,
      rule: "undeclared-read",
      line: 0,
      text: use.name,
    });
  }
  return [...found.values()];
}

const publicMatches = (entry: { match: string }, name: string) =>
  entry.match.endsWith("*") ? name.startsWith(entry.match.slice(0, -1)) : name === entry.match;

function unreadTokens(): string[] {
  const reads = uses.filter((use) => use.kind === "read").map((use) => namePattern(use.name));
  return [...foundation].filter((name) => !reads.some((pattern) => pattern.test(name))).sort();
}

describe("the reader", () => {
  const read = (source: string) =>
    tokenUsesOf(source, "components/x.tsx").map((use) => `${use.kind} ${use.name}`);

  test("tells a declaration from a read", () => {
    expect(
      read(
        [
          `const a = "[--ok-button-gap:0.5rem] gap-(--ok-button-gap) text-(length:--ok-control-md-text) ${"`"}rounded-[var(--ok-radius-self,var(--ok-radius-control))]${"`"}";`,
          `const b = { "--ok-breadcrumb-max": v, ["--ok-cols" as string]: w };`,
          `el.style.setProperty(\n  "--ok-remaining",\n  v,\n);`,
          `const c = "var(--ok-x)"; // --ok-in-a-comment`,
          `/* --ok-in-a-block */ const d = getComputedStyle(e).getPropertyValue("--ok-dur-ripple");`,
        ].join("\n"),
      ),
    ).toEqual([
      "declare --ok-button-gap",
      "read --ok-button-gap",
      "read --ok-control-md-text",
      "read --ok-radius-self",
      "read --ok-radius-control",
      "declare --ok-breadcrumb-max",
      "declare --ok-cols",
      "declare --ok-remaining",
      "read --ok-x",
      "read --ok-dur-ripple",
    ]);
  });

  test("a name with ${…} is a pattern for the names it can stand for", () => {
    const [use] = tokenUsesOf("const a = `px-(--ok-control-${size}-px)`;", "lib/control.ts");
    expect(use!.name).toBe("--ok-control-${size}-px");
    expect(namePattern(use!.name).test("--ok-control-md-px")).toBe(true);
    expect(namePattern(use!.name).test("--ok-control-md-gap")).toBe(false);
  });

  test("reads the style files with the CSS parser", () => {
    expect(foundation.has("--ok-control-md")).toBe(true);
    expect(foundation.has("--ok-shadow-md")).toBe(true);
    expect(declaredInStyles.size).toBeGreaterThanOrEqual(foundation.size);
  });
});

describe("every read is declared", () => {
  ratchet(undeclaredReads(), READS, ["undeclared-read"]);
});

describe("every foundation token is read, public or listed as unused", () => {
  const unread = unreadTokens();
  const unused = new Set(UNUSED_NAMES);

  test("each unread token is in PUBLIC or UNUSED", () => {
    const loose = unread.filter(
      (name) => !unused.has(name) && !PUBLIC.some((entry) => publicMatches(entry, name)),
    );
    expect(loose).toEqual([]);
  });

  test("a PUBLIC entry still covers a token that nothing shipped reads", () => {
    for (const entry of PUBLIC) {
      const waiting = unread.filter((name) => publicMatches(entry, name));
      // Once a component reads every token of an entry, the entry has done its work: delete it.
      expect({ match: entry.match, waiting: waiting.length > 0 }).toEqual({
        match: entry.match,
        waiting: true,
      });
      expect(entry.reason.length).toBeGreaterThanOrEqual(40);
    }
  });

  test("UNUSED names are declared and read by nothing", () => {
    for (const name of UNUSED_NAMES) {
      expect({ name, declared: foundation.has(name) }).toEqual({ name, declared: true });
      expect({ name, unread: unread.includes(name) }).toEqual({ name, unread: true });
    }
  });

  ratchet(
    unread
      .filter((name) => unused.has(name))
      .map((name) => ({
        file: "styles/foundation.css",
        rule: "unused",
        line: 0,
        text: name,
      })),
    UNUSED,
    ["unused"],
  );
});
