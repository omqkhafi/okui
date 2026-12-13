// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { checkSource, type RuleId, type Violation } from "./helpers/agent-contract";
import { shippedRoot, walk } from "./helpers/files";
import { allElements } from "./helpers/jsx";

// The agent contract: the four "Agent operability" rules of AGENTS.md, checked on the JSX of every file
// in registry/okui/components. The checks are static and read the source only, so each one proves
// less than its rule says. What each proves, and what it cannot:
//
// 1. Interactive controls stay on UI SDK parts. PROVES: no lowercase element other than button, a,
//    input, select, textarea, summary, option, label, form, details and dialog has a click handler
//    (onClick, onDoubleClick, onAuxClick, onMouseDown, onMouseUp, touch start and end) unless it has
//    a widget role and a key handler. A handler that only calls preventDefault or stopPropagation
//    does not count. CANNOT PROVE: that a role, key handler or tabIndex is given by a spread of
//    props (a spread is not read); that a pointer-down handler is not a click (onPointerDown and
//    onPointerUp are not checked, charts, sliders and the signature pad drag with them); that a
//    keyboard path exists elsewhere for an element that is only a pointer shortcut.
// 2. Every interactive control has an accessible name. PROVES: a native button, a, input, select,
//    textarea or summary, and an element with a widget role, has an aria-label, an aria-labelledby, a
//    spread of props, text, an expression or a child that is not an icon, or (an input) sits inside
//    a label; and a component named like a control (Button, *Trigger, *Close, *Remove, *Clear,
//    *Previous, *Next, *Toggle, *Link) that holds only icons has an aria-label or aria-labelledby.
//    Hidden elements (aria-hidden, hidden, type="hidden") and an element given as `render={…}` (its
//    component names it) are skipped. CANNOT PROVE: that a name is not empty when the page runs (an
//    expression or a spread is accepted as a source); that a name comes from a label elsewhere
//    (htmlFor and id are not followed); anything about a part whose name comes from inside UI SDK;
//    a control whose component name is not in the list above.
// 3. Links are rendered through Button. PROVES: every `a` (and `m.a`) is the `render` of a Button
//    element, written in place. CANNOT PROVE: that an `a` built elsewhere and passed to a Button is
//    one (a helper returning it is a violation until it is allow-listed); that a link from a
//    consumer's own `render` is, since only shipped source is read.
// 4. Destructive actions carry data-agent-confirm. PROVES, only for what the source itself calls
//    destructive: a Button with variant "destructive" does not turn agentConfirm off (Button adds
//    the attribute for that variant); a data-agent-confirm is never a literal string (its text comes
//    from messages.ts); a file that declares a `destructive` prop, a "danger" tone or reads
//    variant === "destructive" has the attribute on an element or passes the destructive variant to
//    a Button. CANNOT PROVE: which actions are destructive in meaning (a remove or clear button is
//    not marked destructive unless the code says so); that every path of a file with the vocabulary
//    reaches the attribute; a variant or agentConfirm chosen at run time.
//
// The scan reads a file with its own small JSX reader (helpers/jsx.ts) and throws on a file it
// cannot read, so a file never passes by being skipped.
//
// The known violations are in ALLOWED, one entry per file and rule with its count and a reason. The
// list can only shrink: a violation not in it fails, and so does an entry whose file no longer has
// that many.

type Allowed = { file: string; rule: RuleId; count: number; reason: string };

// Files other work is changing: the field files (Input and its types, Textarea, Phone input, Mention
// input, Select, Date input, Date picker, Tag input, Code input, Input group, Expanding search),
// Segmented and Waterfall. Their findings are listed here, not fixed.
const FIELD = "In a field file another change is editing; fix it there";

const ALLOWED: Allowed[] = [
  {
    file: "input.tsx",
    rule: 3,
    count: 1,
    reason: `${FIELD}: the Input group's link is a raw <a> with its own look, not the render of a Button.`,
  },
  {
    file: "phone-input.tsx",
    rule: 3,
    count: 1,
    reason: `${FIELD}: the country's link is a raw <a> with its own look, not the render of a Button.`,
  },
  {
    file: "mention-input.tsx",
    rule: 2,
    count: 1,
    reason: `${FIELD}: TokenInputTokenRemove holds only an icon and gets no aria-label here. UI SDK may name it itself, which this check cannot see.`,
  },
  {
    file: "morph-select.tsx",
    rule: 1,
    count: 1,
    reason: `${FIELD}: the open panel's header is aria-hidden and a pointer shortcut that folds the surface back; the trigger keeps focus and Escape folds it.`,
  },
  {
    file: "breadcrumb.tsx",
    rule: 3,
    count: 1,
    reason:
      "linkRender builds the <a> and returns it as a Button's render. Button owns it, but the element is not written inside the Button, so a per-element check cannot see it.",
  },
  {
    file: "tree.tsx",
    rule: 3,
    count: 1,
    reason:
      "A tree item with an href is a link through TreeItemLabel's render. It is a row of the tree, not a button, and Button's classes would change its look.",
  },
  {
    file: "rich-text-editor.tsx",
    rule: 1,
    count: 1,
    reason:
      "A press below the last line puts the caret at the end, as a textarea does. A pointer shortcut: the editor itself is the focusable control.",
  },
  {
    file: "chart-brush.tsx",
    rule: 1,
    count: 1,
    reason:
      "A double click on the strip selects everything. A pointer shortcut: the two handles are role=slider with arrow keys and the strip is a labelled group.",
  },
  {
    file: "choropleth-chart.tsx",
    rule: 1,
    count: 1,
    reason:
      "A click on the empty map resets the camera. A pointer shortcut: the map's focus container has a key handler and Escape resets.",
  },
  {
    file: "choropleth-chart-dot-grid.tsx",
    rule: 1,
    count: 1,
    reason:
      "Transparent region shapes that take the pointer's click to zoom. A pointer shortcut: the focus container moves between the same regions by key.",
  },
  {
    file: "choropleth-chart-feature.tsx",
    rule: 1,
    count: 1,
    reason:
      "A region of the map takes the pointer's click. A pointer shortcut: the focus container moves between the same regions by key.",
  },
  {
    file: "choropleth-chart-marker.tsx",
    rule: 1,
    count: 1,
    reason:
      "A marker takes the pointer's click to zoom to it. A pointer shortcut: the focus container moves between the markers by key.",
  },
  {
    file: "sunburst-chart.tsx",
    rule: 1,
    count: 3,
    reason:
      "Two segment layers and the center take the pointer's click to zoom in and out. Pointer shortcuts: the keyboard uses the focus container's arrows, Escape and the breadcrumb.",
  },
];

const componentsRoot = join(shippedRoot, "components");
const files = walk(componentsRoot)
  .filter((file) => file.endsWith(".tsx"))
  .sort();
const rel = (file: string) => relative(componentsRoot, file).replaceAll("\\", "/");

const bad: Record<RuleId, [string, string][]> = {
  1: [
    ["div with onClick", `const a = <div onClick={go} />;`],
    ["span with onDoubleClick", `const a = <span onDoubleClick={go}>x</span>;`],
    ["a motion div with onMouseDown", `const a = <m.div onMouseDown={() => go()} />;`],
    ["a role without a key handler", `const a = <div role="button" onClick={go} />;`],
    [
      "a key handler without a widget role",
      `const a = <div role="group" onClick={go} onKeyDown={key} />;`,
    ],
    ["an svg path with onClick", `const a = <svg><path d="M0 0" onClick={go} /></svg>;`],
  ],
  2: [
    ["a button with no name", `const a = <button type="button" onClick={go} />;`],
    ["a button with only an icon", `const a = <button onClick={go}><Icon icon={X} /></button>;`],
    ["an input with no name", `const a = <input type="text" id="x" />;`],
    ["an empty aria-label", `const a = <button aria-label=""><XIcon /></button>;`],
    [
      "a div with a widget role and no name",
      `const a = <div role="slider" tabIndex={0} onKeyDown={key} />;`,
    ],
    ["an icon-only Button", `const a = <Button size="icon"><Icon icon={X} /></Button>;`],
    ["an icon-only Clear part", `const a = <ComboboxClear><XIcon /></ComboboxClear>;`],
    [
      "an icon-only trigger whose render has no name",
      `const a = <MenuTrigger render={<Button />}><Icon icon={X} /></MenuTrigger>;`,
    ],
  ],
  3: [
    ["a raw link", `const a = <a href="/x">x</a>;`],
    ["a motion link", `const a = <m.a href="/x">x</m.a>;`],
    [
      "a link as the render of another part",
      `const a = <TreeItemLabel render={<a href="/x" />} />;`,
    ],
    ["a link as a plain prop", `const a = <Button link={<a href="/x" />} />;`],
  ],
  4: [
    ["a literal data-agent-confirm", `const a = <button data-agent-confirm="" />;`],
    [
      "a destructive Button that opts out",
      `const a = <Button variant="destructive" agentConfirm={false}>x</Button>;`,
    ],
    [
      "a destructive prop that nothing wires",
      `type P = { destructive?: boolean };\nconst a = (p: P) => <div className={p.destructive ? "x" : ""} />;`,
    ],
  ],
};

const good: [string, string][] = [
  ["a button with text", `const a = <button onClick={go}>Save</button>;`],
  [
    "a button with an aria-label and an icon",
    `const a = <button aria-label={m.save} onClick={go}><Icon icon={X} /></button>;`,
  ],
  [
    "a button named by aria-labelledby",
    `const a = <button aria-labelledby="t"><XIcon /></button>;`,
  ],
  ["a button with an expression child", `const a = <button onClick={go}>{label}</button>;`],
  ["a button that takes props", `const a = <button {...props} />;`],
  ["an input in a label", `const a = <label><input type="checkbox" /></label>;`],
  ["an input with an aria-label", `const a = <input aria-label={m.search} />;`],
  ["a hidden input", `const a = <input type="hidden" name="x" />;`],
  ["an input hidden from people", `const a = <input aria-hidden="true" tabIndex={-1} />;`],
  ["a file input that is hidden", `const a = <input type="file" hidden />;`],
  ["a part rendered as a button", `const a = <Close render={<button />}>Close</Close>;`],
  [
    "a Button with an icon and an aria-label",
    `const a = <Button aria-label={m.close}><Icon icon={X} /></Button>;`,
  ],
  ["a Button with an icon and text", `const a = <Button><Icon icon={X} />Close</Button>;`],
  [
    "a trigger whose render is named",
    `const a = <MenuTrigger render={<Button aria-label={m.more} />}><Icon icon={X} /></MenuTrigger>;`,
  ],
  ["a link as the render of a Button", `const a = <Button render={<a href="/x" />}>Go</Button>;`],
  [
    "a link in an expression of a Button's render",
    `const a = <Button render={render ?? <a />}>Go</Button>;`,
  ],
  [
    "a div with a widget role, a key handler and a click",
    `const a = <div role="button" aria-label={m.go} tabIndex={0} onKeyDown={key} onClick={go} />;`,
  ],
  [
    "a div that only stops the click",
    `const a = <div onClick={(event) => event.stopPropagation()} />;`,
  ],
  [
    "a div that only prevents a press",
    `const a = <div onMouseDown={(e) => e.preventDefault()} />;`,
  ],
  ["a div that drags", `const a = <div onPointerDown={start} onPointerUp={end} />;`],
  ["a destructive Button", `const a = <Button variant="destructive">Delete</Button>;`],
  [
    "an attribute from messages",
    `const a = <button data-agent-confirm={messages.confirmByPerson}>x</button>;`,
  ],
  [
    "a destructive prop that sets the attribute",
    `type P = { destructive?: boolean };\nconst a = (p: P) => <li data-agent-confirm={p.destructive ? m.confirm : undefined}>x</li>;`,
  ],
  [
    "a destructive prop passed to a Button",
    `type P = { destructive?: boolean };\nconst a = (p: P) => <Button variant={p.destructive ? "destructive" : "default"}>x</Button>;`,
  ],
  ["a comparison and a type argument", `const n = useRef<HTMLDivElement>(null); const b = a < b;`],
  ["a generic arrow", `const f = <T,>(x: T) => x; const g = <T extends object>(x: T) => x;`],
  ["text with an apostrophe", `const a = <p>Don't <b>stop</b></p>;`],
  [
    "a regular expression and a string with a tag in it",
    `const r = /<div onClick=/; const s = "<div onClick={x}>";`,
  ],
];

describe("the reader of JSX", () => {
  test("reads tags, attributes, children and where an element is written", () => {
    const source = `const a = (
      <Outer render={<a href="/x" />} {...rest} data-x="1" flag>
        text {value} {/* note */}
        <Inner />
      </Outer>
    );`;
    const elements = allElements(source);
    expect(elements.map((e) => e.tag)).toEqual(["Outer", "a", "Inner"]);
    const [outer, link, inner] = elements;
    expect(outer!.attrs.map((a) => [a.name, a.kind])).toEqual([
      ["render", "expr"],
      ["...", "spread"],
      ["data-x", "string"],
      ["flag", "none"],
    ]);
    expect(outer!.children.map((c) => c.type)).toEqual(["text", "expr", "element"]);
    expect(link!.via).toBe("render");
    expect(link!.parent?.tag).toBe("Outer");
    expect(inner!.via).toBeUndefined();
    expect(inner!.selfClosing).toBe(true);
  });

  test("an unclosed or mismatched element throws instead of passing", () => {
    expect(() => allElements(`const a = <div><span></div>;`)).toThrow();
    expect(() => allElements(`const a = <div>`)).toThrow();
  });
});

describe("the checks", () => {
  for (const rule of [1, 2, 3, 4] as const) {
    for (const [name, source] of bad[rule]) {
      test(`rule ${rule} catches ${name}`, () => {
        expect(checkSource(source).filter((v) => v.rule === rule).length).toBeGreaterThan(0);
      });
    }
  }

  for (const [name, source] of good) {
    test(`allows ${name}`, () => {
      expect(checkSource(source)).toEqual([]);
    });
  }
});

describe("shipped components", () => {
  const found = new Map<string, Violation[]>();
  for (const file of files) {
    const violations = checkSource(readFileSync(file, "utf8"));
    if (violations.length > 0) found.set(rel(file), violations);
  }
  const allowed = (file: string, rule: RuleId) =>
    ALLOWED.find((entry) => entry.file === file && entry.rule === rule)?.count ?? 0;
  const count = (file: string, rule: RuleId) =>
    found.get(file)?.filter((v) => v.rule === rule).length ?? 0;

  test("the scan reads every component file", () => {
    expect(files.length).toBeGreaterThan(100);
  });

  test("every violation is in the allow-list, by file and rule", () => {
    const unexpected: string[] = [];
    for (const [file, violations] of found) {
      for (const rule of [1, 2, 3, 4] as const) {
        const extra = violations.filter((v) => v.rule === rule).slice(allowed(file, rule));
        for (const v of extra) unexpected.push(`rule ${rule} ${file}:${v.line} ${v.message}`);
      }
    }
    expect(unexpected).toEqual([]);
  });

  test("an allow-listed entry still has the violations it lists, so the list only shrinks", () => {
    const stale = ALLOWED.filter((entry) => count(entry.file, entry.rule) < entry.count).map(
      (entry) =>
        `${entry.file} rule ${entry.rule}: lists ${entry.count}, found ${count(entry.file, entry.rule)}`,
    );
    expect(stale).toEqual([]);
  });

  test("every allow-list entry names an existing file, once, and gives a reason", () => {
    const names = new Set(files.map(rel));
    const seen = new Set<string>();
    for (const entry of ALLOWED) {
      const key = `${entry.file}:${entry.rule}`;
      expect({ key, exists: names.has(entry.file) }).toEqual({ key, exists: true });
      expect({ key, repeated: seen.has(key) }).toEqual({ key, repeated: false });
      expect({ key, reason: entry.reason.length >= 40 }).toEqual({ key, reason: true });
      seen.add(key);
    }
  });
});
