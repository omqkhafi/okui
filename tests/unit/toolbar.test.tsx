// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../registry/okui/components/menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../registry/okui/components/select";
import {
  createToolbarController,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
  ToolbarToggle,
  ToolbarToggleGroup,
  ToolbarToggleItem,
  useToolbarLook,
} from "../../registry/okui/components/toolbar";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

const source = readFileSync(join(root, "registry/okui/components/toolbar.tsx"), "utf8");
// What the server sends: the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const tag = (html: string, pattern: string) =>
  new RegExp(`<[a-z]+[^>]*${pattern}[^>]*>`).exec(html)![0];
const attr = (element: string, name: string) => new RegExp(` ${name}="([^"]*)"`).exec(element)?.[1];
const classes = (element: string) =>
  attr(element, "class")!.replaceAll("&amp;", "&").replaceAll("&gt;", ">");

describe("Toolbar", () => {
  test("a shortcut draws key caps after the open label and sets aria-keyshortcuts", () => {
    const html = server(
      <Toolbar aria-label="Actions" expandLabels>
        <ToolbarButton label="Search" shortcut="mod+k">
          s
        </ToolbarButton>
        <ToolbarButton label="Reply">r</ToolbarButton>
      </Toolbar>,
    );
    const search = control(html, "Search");
    expect(search).toMatch(/aria-keyshortcuts="[^"]*K[^"]*"/i);
    expect(control(html, "Reply")).not.toContain("aria-keyshortcuts");
    // The caps are drawn once, inside the button that has them, and are hidden from screen readers
    // (the button says them in aria-keyshortcuts).
    expect(html.match(/<kbd\b/g)?.length).toBeGreaterThan(0);
    expect(html).toMatch(/<kbd[^>]*aria-hidden="true"/);
  });

  test("is a named toolbar with its orientation, and one tab stop", () => {
    const html = server(
      <Toolbar aria-label="Editor">
        <ToolbarButton>One</ToolbarButton>
        <ToolbarButton>Two</ToolbarButton>
        <ToolbarButton>Three</ToolbarButton>
      </Toolbar>,
    );
    const bar = tag(html, 'data-slot="toolbar"');
    expect(attr(bar, "role")).toBe("toolbar");
    expect(attr(bar, "aria-label")).toBe("Editor");
    expect(attr(bar, "aria-orientation")).toBe("horizontal");
    // A roving focus: the first control holds the tab stop and the others are reached by arrows.
    expect([...html.matchAll(/data-slot="button" tabindex="(-?\d)"/g)].map((m) => m[1])).toEqual([
      "0",
      "-1",
      "-1",
    ]);
  });

  test("a vertical bar says so, and its separators run across it", () => {
    const html = server(
      <Toolbar orientation="vertical" aria-label="Tools">
        <ToolbarButton>One</ToolbarButton>
        <ToolbarSeparator />
        <ToolbarButton>Two</ToolbarButton>
      </Toolbar>,
    );
    expect(attr(tag(html, 'role="toolbar"'), "aria-orientation")).toBe("vertical");
    const line = tag(html, 'data-slot="toolbar-separator"');
    expect(attr(line, "role")).toBe("separator");
    expect(attr(line, "aria-orientation")).toBe("horizontal");
    expect(classes(tag(html, 'role="toolbar"'))).toContain("data-[orientation=vertical]:flex-col");
  });

  test("a separator in a row is a vertical line from the border token", () => {
    const html = server(
      <Toolbar aria-label="Bar">
        <ToolbarButton>One</ToolbarButton>
        <ToolbarSeparator />
      </Toolbar>,
    );
    const line = tag(html, 'data-slot="toolbar-separator"');
    expect(attr(line, "aria-orientation")).toBe("vertical");
    expect(classes(line)).toContain("bg-border");
    expect(classes(line)).toContain("data-[orientation=vertical]:w-px");
  });

  test("passes its size to buttons, icon buttons, links, toggles and the field", () => {
    const html = server(
      <Toolbar aria-label="Bar" size="sm">
        <ToolbarButton>Text</ToolbarButton>
        <ToolbarButton icon aria-label="Icon">
          i
        </ToolbarButton>
        <ToolbarLink href="#x">Link</ToolbarLink>
        <ToolbarToggleGroup aria-label="Style">
          <ToolbarToggleItem value="a" aria-label="A">
            A
          </ToolbarToggleItem>
        </ToolbarToggleGroup>
        <ToolbarToggle aria-label="Alone">B</ToolbarToggle>
        <ToolbarInput aria-label="Find" />
      </Toolbar>,
    );
    const button = tag(html, 'data-slot="button"[^>]*type="button"');
    expect(attr(button, "data-size")).toBe("sm");
    expect(attr(button, "data-variant")).toBe("ghost");
    expect(classes(button)).toContain("h-(--ok-control-sm)");
    expect(attr(tag(html, 'aria-label="Icon"'), "data-size")).toBe("icon-sm");
    const link = tag(html, 'href="#x"');
    expect(link.startsWith("<a ")).toBe(true);
    expect(attr(link, "data-size")).toBe("sm");
    expect(attr(tag(html, 'data-slot="toggle-group"'), "data-size")).toBe("sm");
    expect(attr(tag(html, 'aria-label="Alone"'), "data-size")).toBe("sm");
    const field = tag(html, 'data-slot="input"');
    expect(attr(field, "data-variant")).toBe("soft");
    expect(classes(field)).toContain("h-(--ok-control-sm)");
  });

  test("buttons are flat by default, and a control can choose its own", () => {
    const html = server(
      <Toolbar aria-label="Bar">
        <ToolbarButton>Plain</ToolbarButton>
        <ToolbarButton variant="destructive" size="lg">
          Own
        </ToolbarButton>
        <ToolbarToggleGroup aria-label="Style" variant="solid">
          <ToolbarToggleItem value="a" aria-label="A">
            A
          </ToolbarToggleItem>
        </ToolbarToggleGroup>
      </Toolbar>,
    );
    expect(
      [...html.matchAll(/data-variant="(\w+)" data-size="([\w-]+)" data-slot="button"/g)].map(
        (m) => `${m[1]} ${m[2]}`,
      ),
    ).toEqual(["ghost default", "destructive lg"]);
    // A toggle in a group takes the group's choice.
    expect(attr(tag(html, 'data-slot="toggle-group"'), "data-variant")).toBe("solid");
    expect(attr(tag(html, 'aria-label="A"'), "data-variant")).toBe("solid");
  });

  test("controls are rounded by the bar's corner through the token, never a number", () => {
    const html = server(
      <Toolbar aria-label="Bar">
        <ToolbarButton>One</ToolbarButton>
        <ToolbarToggle aria-label="T">T</ToolbarToggle>
      </Toolbar>,
    );
    const rounded = "rounded-[var(--ok-bar-radius,var(--ok-radius-self,var(--ok-radius-control)))]";
    expect(classes(tag(html, 'data-slot="button"[^>]*type="button"'))).toContain(rounded);
    expect(classes(tag(html, 'data-slot="toggle"'))).toContain(rounded);
    // The bar is a surface, and its padding is taken off for what is inside it.
    const bar = classes(tag(html, 'role="toolbar"'));
    expect(bar).toContain("rounded-(--ok-radius-surface)");
    expect(bar).toContain(
      "[--ok-bar-radius:max(0px,calc(var(--ok-radius-surface)-var(--ok-bar-pad)))]",
    );
    expect(bar).not.toMatch(/rounded-(sm|md|lg|xl|full|\[\d)/);
  });

  test("a bare bar has no box and no corner for its controls to fit", () => {
    const bar = classes(tag(server(<Toolbar aria-label="Bar" surface="bare" />), 'role="toolbar"'));
    expect(bar).toContain("bg-transparent");
    expect(bar).toContain("[--ok-bar-pad:0px]");
    expect(bar).not.toContain("[--ok-bar-radius");
  });

  test("overflow is wrap, scroll or visible, and the bar can fill its width", () => {
    const of = (overflow: "wrap" | "scroll" | "visible") =>
      classes(tag(server(<Toolbar aria-label="Bar" overflow={overflow} />), 'role="toolbar"'));
    expect(of("wrap")).toContain("flex-wrap");
    expect(of("scroll")).toContain("overflow-auto");
    expect(of("scroll")).toContain("[--ok-bar-gutter:0.125rem]");
    expect(of("visible")).toContain("flex-nowrap");
    expect(
      classes(tag(server(<Toolbar aria-label="Bar" fullWidth />), 'role="toolbar"')),
    ).toContain("w-full");
  });

  test("the space between controls is a token of the bar, and a group can have its own", () => {
    const html = server(
      <Toolbar aria-label="Bar" spacing={2}>
        <ToolbarGroup aria-label="Joined" spacing={0}>
          <ToolbarButton>A</ToolbarButton>
          <ToolbarButton>B</ToolbarButton>
        </ToolbarGroup>
      </Toolbar>,
    );
    expect(attr(tag(html, 'role="toolbar"'), "style")).toContain("* 2");
    const group = tag(html, 'data-slot="toolbar-group"');
    expect(attr(group, "role")).toBe("group");
    expect(attr(group, "data-joined")).toBe("");
    expect(attr(group, "style")).toContain("* 0");
    expect(classes(group)).toContain(
      "data-joined:data-[orientation=horizontal]:[&>*:not(:last-child)]:rounded-e-none",
    );
  });

  test("a disabled control stays focusable with aria-disabled, and can be skipped instead", () => {
    const html = server(
      <Toolbar aria-label="Bar">
        <ToolbarButton>Reply</ToolbarButton>
        <ToolbarButton disabled>Archive</ToolbarButton>
        <ToolbarButton disabled focusableWhenDisabled={false}>
          Delete
        </ToolbarButton>
      </Toolbar>,
    );
    const archive = tag(html, 'aria-disabled="true"');
    expect(archive).not.toContain(" disabled=");
    expect(attr(archive, "data-disabled")).toBe("");
    expect(html).toMatch(/<button[^>]* disabled=""[^>]*>[^<]*<span[^>]*>Delete/);
  });

  test("a disabled bar and a disabled group disable what is in them", () => {
    const bar = server(
      <Toolbar aria-label="Bar" disabled>
        <ToolbarButton>One</ToolbarButton>
        <ToolbarInput aria-label="Find" />
      </Toolbar>,
    );
    expect(bar.match(/aria-disabled="true"/g)).toHaveLength(2);
    const group = server(
      <Toolbar aria-label="Bar">
        <ToolbarGroup aria-label="History" disabled>
          <ToolbarButton>Undo</ToolbarButton>
          <ToolbarLink href="#x">Link</ToolbarLink>
        </ToolbarGroup>
      </Toolbar>,
    );
    expect(group.match(/aria-disabled="true"/g)).toHaveLength(2);
  });

  test("a menu trigger and a select trigger join the bar", () => {
    const html = server(
      <Toolbar aria-label="Bar" size="sm">
        <Menu>
          <ToolbarButton render={<MenuTrigger />}>Share</ToolbarButton>
          <MenuContent>
            <MenuItem value="a">A</MenuItem>
          </MenuContent>
        </Menu>
        <Select defaultValue="1">
          <ToolbarButton plain render={<SelectTrigger aria-label="Zoom" className="w-28" />} />
          <SelectContent>
            <SelectItem value="1">100%</SelectItem>
          </SelectContent>
        </Select>
      </Toolbar>,
    );
    // The menu trigger is a Button in the bar's size, with the menu's own attributes.
    const trigger = tag(html, 'aria-haspopup="menu"');
    expect(attr(trigger, "data-slot")).toBe("button");
    expect(attr(trigger, "data-size")).toBe("sm");
    expect(attr(trigger, "data-orientation")).toBe("horizontal");
    // The select trigger keeps its own look and still takes the bar's tab stop and orientation.
    const select = tag(html, 'aria-label="Zoom"');
    expect(select).toContain("data-orientation");
    expect(html).toContain('data-slot="select-field"');
    expect(classes(tag(html, 'data-slot="select-field"'))).toContain("w-28");
  });

  test("a field of your own is used as it is", () => {
    const html = server(
      <Toolbar aria-label="Bar">
        <ToolbarInput render={<input data-own="" aria-label="Own" className="own" />} />
      </Toolbar>,
    );
    const field = tag(html, "data-own");
    expect(attr(field, "class")).toContain("own");
    expect(attr(field, "class")).not.toContain("w-48");
    expect(attr(field, "data-slot")).toBe("toolbar-input");
  });

  test("a link is rendered through Button and keeps its href", () => {
    const html = server(
      <Toolbar aria-label="Bar">
        <ToolbarLink href="/docs" variant="link">
          Docs
        </ToolbarLink>
        <ToolbarLink href="/other" render={<a data-router="" />}>
          Other
        </ToolbarLink>
      </Toolbar>,
    );
    const docs = tag(html, 'href="/docs"');
    expect(docs.startsWith("<a ")).toBe(true);
    expect(attr(docs, "data-variant")).toBe("link");
    expect(tag(html, 'href="/other"')).toContain("data-router");
  });

  test("useToolbarLook gives the bar's look to a control of your own, and null outside", () => {
    function Probe() {
      const look = useToolbarLook();
      return <i data-look={look ? look.size : "none"} />;
    }
    expect(server(<Probe />)).toContain('data-look="none"');
    expect(
      server(
        <Toolbar aria-label="Bar" size="lg">
          <Probe />
        </Toolbar>,
      ),
    ).toContain('data-look="lg"');
  });

  test("has a controller that moves focus", () => {
    const controller = createToolbarController();
    expect(typeof controller.focus).toBe("function");
    expect(server(<Toolbar aria-label="Bar" controller={controller} />)).toContain(
      'role="toolbar"',
    );
  });

  test("renders the same markup twice, so a browser hydrates it", () => {
    const element = (
      <Toolbar aria-label="Bar" size="lg">
        <ToolbarButton>One</ToolbarButton>
        <ToolbarToggleGroup aria-label="Style" multiple>
          <ToolbarToggleItem value="a" aria-label="A">
            A
          </ToolbarToggleItem>
        </ToolbarToggleGroup>
      </Toolbar>
    );
    expect(server(element)).toBe(server(element));
  });
});

describe("Toolbar source", () => {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

  test("starts with the license and takes UI SDK from its own path", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0\n")).toBe(true);
    expect(source).toContain('from "@ui-sdk/react/toolbar"');
  });

  test("uses logical properties only, and does not set a direction", () => {
    expect(code).not.toMatch(/\b(left|right)\b/i);
    expect(code).not.toMatch(/\b(ml|mr|pl|pr)-/);
    expect(code).not.toMatch(/text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
    expect(code).not.toMatch(/\bdir=/);
  });

  test("takes strings from the messages, and warns about a bar with no name", () => {
    expect(code).toContain('warnOnce("toolbarNeedsLabel")');
    expect(en.toolbarNeedsLabel).toContain("aria-label");
    expect(ar.toolbarNeedsLabel).toContain("aria-label");
    expect(/[؀-ۿ]/.test(ar.toolbarNeedsLabel)).toBe(true);
  });

  test("builds its class names in full: no template makes one", () => {
    expect(code).not.toMatch(/className=\{`/);
    expect(code).not.toMatch(/cn\([^)]*`/);
  });

  test("curves come from the theme tokens only", () => {
    for (const match of code.matchAll(/rounded-[^\s"'`\]]*\[?[^\s"'`]*/g)) {
      expect(match[0]).toMatch(
        /rounded-(\(--ok-radius-surface\)|\[var\(--ok-bar-radius|e-none|s-none|t-none|b-none)/,
      );
    }
  });
});

describe("Toolbar item and examples", () => {
  const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8")) as {
    items: {
      name: string;
      dependencies?: string[];
      registryDependencies?: string[];
      files: { path: string; target: string }[];
    }[];
  };
  const item = registry.items.find((entry) => entry.name === "toolbar")!;

  test("is one file that installs to components/okui and needs the controls it wraps", () => {
    expect(item.files).toEqual([
      expect.objectContaining({
        path: "registry/okui/components/toolbar.tsx",
        target: "components/okui/toolbar.tsx",
      }),
    ]);
    expect(item.registryDependencies).toEqual(
      expect.arrayContaining([
        "@okui/foundation",
        "@okui/button",
        "@okui/icon",
        "@okui/input",
        "@okui/toggle",
      ]),
    );
    const sdk = registry.items
      .find((entry) => entry.name === "toggle")!
      .dependencies!.filter((name) => name.startsWith("@ui-sdk/"));
    expect(item.dependencies).toEqual(sdk);
  });

  test("every example has an Arabic twin that holds Arabic, and both are listed", () => {
    const dir = join(root, "content/examples/toolbar");
    const names = readdirSync(dir)
      .filter((file) => /^[a-z-]+\.tsx$/.test(file))
      .map((file) => file.replace(/\.tsx$/, ""));
    expect(names.length).toBeGreaterThanOrEqual(7);
    for (const name of names) {
      expect(existsSync(join(dir, `${name}.ar.tsx`))).toBe(true);
      expect(/[؀-ۿ]/.test(readFileSync(join(dir, `${name}.ar.tsx`), "utf8"))).toBe(true);
    }
    const index = readFileSync(join(dir, "index.ts"), "utf8");
    for (const name of names) expect(index).toContain(`"./${name}"`);
  });

  test("the two pages show the same code and the same examples", () => {
    const blocks = (locale: string) => {
      const text = readFileSync(
        join(root, `content/${locale}/docs/components/button/toolbar.mdx`),
        "utf8",
      );
      return {
        code: [...text.matchAll(/```tsx\n([\s\S]*?)```/g)].map((m) => m[1]),
        previews: [...text.matchAll(/<ComponentPreview name="([^"]+)"/g)].map((m) => m[1]),
      };
    };
    expect(blocks("ar")).toEqual(blocks("en"));
  });
});

// The opening tag of the control named `label`.
const control = (html: string, label: string) =>
  html.match(new RegExp(`<(?:button|a)\\b[^>]*aria-label="${label}"[^>]*>`))?.[0] ?? "";

const labelledBar = (props: Partial<React.ComponentProps<typeof Toolbar>> = {}) =>
  server(
    <Toolbar aria-label="Actions" expandLabels {...props}>
      <ToolbarButton value="reply" label="Reply">
        r
      </ToolbarButton>
      <ToolbarButton label="Archive" doneLabel="Archived">
        a
      </ToolbarButton>
      <ToolbarButton variant="destructive" label="Delete">
        d
      </ToolbarButton>
      <ToolbarLink label="Docs" href="/docs">
        l
      </ToolbarLink>
    </Toolbar>,
  );

describe("Toolbar labels", () => {
  test("a label names its item, and the word and icon on screen are hidden from readers", () => {
    const html = labelledBar();
    for (const label of ["Reply", "Archive", "Delete", "Docs"]) {
      expect(control(html, label)).not.toBe("");
    }
    expect(html).toMatch(/<span aria-hidden="true" data-slot="toolbar-label"/);
    expect(html).toMatch(/<span aria-hidden="true" data-slot="toolbar-icon"/);
    expect(control(html, "Docs").startsWith("<a ")).toBe(true);
  });

  test("none is open at rest, and defaultExpanded opens one by its value or label", () => {
    expect(labelledBar()).not.toContain('data-expanded=""');
    const first = labelledBar({ defaultExpanded: "reply" });
    expect(first.match(/data-expanded=""/g)).toHaveLength(1);
    expect(control(first, "Reply")).toContain('data-expanded=""');
    expect(first).toContain("grid-cols-[1fr]");
    expect(control(labelledBar({ defaultExpanded: "Archive" }), "Archive")).toContain(
      'data-expanded=""',
    );
  });

  test("a bar that does not expand draws the icon alone, still named", () => {
    const html = labelledBar({ expandLabels: false });
    expect(html).not.toContain('data-slot="toolbar-label"');
    expect(control(html, "Reply")).toContain('data-size="icon"');
  });

  test("both words are in the track, so a confirmation never changes the width", () => {
    expect(labelledBar()).toContain(">Archived</span>");
  });

  test("a destructive item is one a person confirms", () => {
    const html = labelledBar();
    expect(control(html, "Delete")).toContain("data-agent-confirm");
    expect(html.match(/data-agent-confirm/g)).toHaveLength(1);
  });

  test("an expanding bar does not wrap, and a column of it is start-aligned", () => {
    const bar = classes(tag(labelledBar(), 'role="toolbar"'));
    expect(bar).toContain("flex-nowrap");
    const column = classes(tag(labelledBar({ orientation: "vertical" }), 'role="toolbar"'));
    expect(column).toContain("data-[orientation=vertical]:items-start");
    expect(column).not.toContain("data-[orientation=vertical]:items-stretch");
  });

  test("the bar has a polite live region for the confirmation", () => {
    expect(labelledBar()).toContain('aria-live="polite"');
  });
});
