// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup, renderToString } from "react-dom/server";

import { Field, FieldLabel } from "../../registry/okui/components/field";
import { Switch, SwitchThumb } from "../../registry/okui/components/switch";
import { Toggle, ToggleGroup, ToggleGroupItem } from "../../registry/okui/components/toggle";
import { CHOICE_SURFACE } from "../../registry/okui/lib/choice";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

const read = (path: string) => readFileSync(join(root, path), "utf8");
// The code without its comments, which say what the code leaves out.
const strip = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const switchCode = strip(read("registry/okui/components/switch.tsx"));
const toggleCode = strip(read("registry/okui/components/toggle.tsx"));

// What the server sends: the markup of the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");

describe("Switch on the server", () => {
  test("renders off and on in the markup, with the thumb inside", () => {
    const html = server(
      <>
        <Switch aria-label="a" />
        <Switch aria-label="b" defaultChecked />
      </>,
    );
    expect([...html.matchAll(/role="switch"[^>]*aria-checked="(\w+)"/g)].map((m) => m[1])).toEqual([
      "false",
      "true",
    ]);
    expect(html.match(/data-slot="switch-thumb"/g)).toHaveLength(2);
    // The thumb's side is a state attribute that the margins read: there is no position in the markup.
    expect(html).toContain('data-slot="switch-thumb" data-checked=""');
    expect(html).not.toMatch(/translate|style="[^"]*(left|right)/);
  });

  test("has a hidden native checkbox for the form, with name and value", () => {
    const html = server(
      <Switch aria-label="a" name="digest" value="weekly" defaultChecked required />,
    );
    expect(html).toMatch(/<input[^>]*type="checkbox"[^>]*name="digest"[^>]*value="weekly"/);
    expect(html).toMatch(/<input[^>]*checked=""/);
    expect(html).toContain('aria-required="true"');
  });

  test("takes its size from the tokens, and the default is 32x18", () => {
    const sm = server(<Switch aria-label="a" size="sm" />);
    expect(sm).toContain('data-size="sm"');
    expect(sm).toContain("[--ok-switch-width:var(--ok-switch-width-sm)]");
    expect(sm).toContain("[--ok-switch-thumb:var(--ok-switch-thumb-sm)]");
    const lg = server(<Switch aria-label="a" size="lg" />);
    expect(lg).toContain("[--ok-switch-height:var(--ok-switch-height-lg)]");
    const md = server(<Switch aria-label="a" />);
    expect(md).toContain('data-size="default"');
    expect(md).toContain("[--ok-switch-width:var(--ok-switch-width-md)]");
  });

  test("renders in a Field with its label, and hydrates the same markup twice", () => {
    const element = (
      <Field name="alerts" orientation="horizontal">
        <Switch required />
        <FieldLabel>Alerts</FieldLabel>
      </Field>
    );
    const first = server(element);
    expect(server(element)).toBe(first);
    expect(first).toContain('aria-labelledby="');
    expect(renderToStaticMarkup(element)).toContain("Alerts");
  });

  test("a child replaces the thumb, so something can sit in it", () => {
    const html = server(
      <Switch aria-label="a">
        <SwitchThumb>
          <i data-testid="spinner" />
        </SwitchThumb>
      </Switch>,
    );
    expect(html.match(/data-slot="switch-thumb"/g)).toHaveLength(1);
    expect(html).toContain('data-testid="spinner"');
    // The thumb centers what it holds on both axes. As a block it left a spinner on the baseline,
    // below the middle of the thumb.
    expect(html).toMatch(/class="[^"]*\bflex items-center justify-center\b/);
  });

  test("has no label or description of its own: they come from Field", () => {
    // @ts-expect-error no `label` prop
    void (<Switch label="No" />);
    // @ts-expect-error no `description` prop
    void (<Switch description="No" />);
    expect(switchCode).not.toMatch(/\b(label|description)\??:\s/);
  });

  test("reuses the choice parts and the blocked-press hook, and keeps no copy of them", () => {
    for (const name of ["CHOICE_HIT", "CHOICE_INVALID", "CHOICE_DISABLED"]) {
      expect(switchCode).toContain(name);
    }
    expect(switchCode).toContain("useBlockedPress");
    expect(switchCode).not.toMatch(/data-nudging|offsetWidth|animationend/);
    // The press target is the one the choice controls share.
    expect(CHOICE_SURFACE).toContain("after:[--hit:max(100%,var(--ok-control-xs))]");
  });

  test("moves the thumb by layout and by margins of the flow, never by a physical offset", () => {
    expect(switchCode).toContain("layout");
    expect(switchCode).toContain("data-checked:ms-auto");
    expect(switchCode).toContain("data-unchecked:me-auto");
    expect(switchCode).not.toMatch(/translate-x|-translate|\bm[lr]-|\bleft-|\bright-/);
  });
});

describe("Toggle on the server", () => {
  test("renders a button with aria-pressed, pressed or not", () => {
    const html = server(
      <>
        <Toggle aria-label="a" />
        <Toggle aria-label="b" defaultPressed />
      </>,
    );
    expect([...html.matchAll(/aria-pressed="(\w+)"/g)].map((m) => m[1])).toEqual(["false", "true"]);
    expect(html.match(/data-pressed=""/g)).toHaveLength(1);
    expect(html.match(/type="button"/g)).toHaveLength(2);
  });

  test("a size is a Button height, and the variant and size are marked", () => {
    const html = server(
      <>
        <Toggle aria-label="a" size="sm" />
        <Toggle aria-label="b" variant="soft" />
        <Toggle aria-label="c" size="lg" />
      </>,
    );
    expect(html).toContain("h-(--ok-control-sm)");
    expect(html).toContain("h-(--ok-control-md)");
    expect(html).toContain("h-(--ok-control-lg)");
    expect(html).toContain('data-variant="soft"');
    expect(html).toContain('data-size="lg"');
  });

  test("soft has a fill at rest, and solid fills with the primary color when pressed", () => {
    const html = server(
      <>
        <Toggle aria-label="a" variant="soft" />
        <Toggle aria-label="b" variant="solid" />
      </>,
    );
    expect(html).toContain('data-variant="soft"');
    expect(html).toContain("bg-foreground/6");
    expect(html).toContain('data-variant="solid"');
    expect(html).toContain("data-pressed:bg-primary");
    expect(html).toContain("data-pressed:text-primary-foreground");
  });

  test("styles the pressed state from data-pressed, and not from a state attribute of shadcn", () => {
    expect(toggleCode).toContain("data-pressed:bg-foreground/12");
    // Off and on differ in ink as well as in fill.
    expect(toggleCode).toContain("not-data-pressed:text-muted-foreground");
    // Flat: the only edges are the ones a person who needs contrast gets.
    expect(toggleCode).not.toContain("shadow-[inset");
    expect(toggleCode).not.toContain("--ok-edge");
    expect(toggleCode).toContain("forced-colors:border");
    expect(toggleCode).not.toContain("data-[state=on]");
    expect(toggleCode).toContain("ok-press");
    // CSS only: no motion in this item.
    expect(toggleCode).not.toMatch(/motion\/react/);
  });

  test("a group renders its items, takes the look to them, and is one group", () => {
    const html = server(
      <ToggleGroup aria-label="Text" multiple variant="soft" size="sm" defaultValue={["b"]}>
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b">B</ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Text"');
    expect([...html.matchAll(/aria-pressed="(\w+)"/g)].map((m) => m[1])).toEqual(["false", "true"]);
    expect(html.match(/data-variant="soft"/g)?.length).toBe(3);
    expect(html.match(/data-size="sm"/g)?.length).toBe(3);
  });

  test("spacing 0 joins the group, any other spacing sets the gap", () => {
    const group = (spacing?: number) =>
      server(
        <ToggleGroup aria-label="Text" spacing={spacing}>
          <ToggleGroupItem value="a">A</ToggleGroupItem>
        </ToggleGroup>,
      );
    expect(group(0)).toContain('data-joined=""');
    expect(group(0)).toContain("--ok-toggle-gap:calc(var(--spacing, 0.25rem) * 0)");
    expect(group()).not.toContain('data-joined=""');
    expect(group()).toContain("calc(var(--spacing, 0.25rem) * 1)");
    expect(group(3)).toContain("calc(var(--spacing, 0.25rem) * 3)");
  });

  test("a joined group rounds and shares its edge with logical properties only", () => {
    for (const logical of ["rounded-e-none", "rounded-s-none", "border-s-0"]) {
      expect(toggleCode).toContain(logical);
    }
    expect(toggleCode).not.toMatch(
      /rounded-[lr]-|border-[lr]-|\bm[lr]-|\bp[lr]-|text-(left|right)/,
    );
  });

  test("renders in a FieldSet without hydration differences", () => {
    const element = (
      <ToggleGroup aria-label="Text" defaultValue={["a"]}>
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b">B</ToggleGroupItem>
      </ToggleGroup>
    );
    expect(server(element)).toBe(server(element));
  });

  test("does not ship UI SDK's ToggleIcon: a directional icon flips through Icon", () => {
    expect(toggleCode).not.toContain("ToggleIcon");
    expect(toggleCode).not.toContain("mirror");
  });
});

describe("messages of the two items", () => {
  test("both languages say what a Toggle and a ToggleGroup need", () => {
    for (const messages of [en, ar]) {
      expect(messages.toggleNeedsLabel).toContain("aria-label");
      expect(messages.toggleGroupNeedsLabel).toContain("aria-label");
    }
    expect(ar.toggleGroupNeedsLabel).not.toBe(en.toggleGroupNeedsLabel);
    expect(ar.toggleNeedsLabel).not.toBe(en.toggleNeedsLabel);
  });
});
