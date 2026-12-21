// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import {
  createMenubarController,
  createMenuController,
  createNavigationMenuController,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  Menubar,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuList,
  NavigationMenuTrigger,
  type MenuData,
} from "../../registry/okui/components/menu";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

const source = readFileSync(join(root, "registry/okui/components/menu.tsx"), "utf8");
// What the server sends: the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const tag = (html: string, slot: string) =>
  new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`).exec(html)![0];
const classesOf = (html: string) => attr(html, "class")!.replaceAll("&amp;", "&").split(" ");

const basic = (
  <Menu defaultOpen>
    <MenuTrigger>Actions</MenuTrigger>
    <MenuContent>
      <MenuItem value="rename">Rename</MenuItem>
      <MenuItem value="save" shortcut="mod+s">
        Save
      </MenuItem>
      <MenuSeparator />
      <MenuItem value="delete" destructive>
        Delete
      </MenuItem>
    </MenuContent>
  </Menu>
);

describe("Menu on the server (the real UI SDK)", () => {
  test("the trigger opens a menu, and the content is that menu with menu items", () => {
    const html = server(basic);
    const trigger = tag(html, "menu-trigger");
    expect(trigger).toContain('aria-haspopup="menu"');
    expect(trigger).toContain('aria-expanded="true"');
    const content = tag(html, "menu-content");
    expect(content).toContain('role="menu"');
    expect(attr(trigger, "aria-controls")).toBe(attr(content, "id"));
    expect(html.match(/role="menuitem"/g)).toHaveLength(3);
    expect(html).toContain('role="separator"');
  });

  test("closed content is not in the page, and keepMounted leaves it there, hidden", () => {
    const closed = server(
      <Menu>
        <MenuTrigger>x</MenuTrigger>
        <MenuContent>
          <MenuItem>a</MenuItem>
        </MenuContent>
      </Menu>,
    );
    expect(closed).not.toContain('data-slot="menu-content"');
    const kept = server(
      <Menu>
        <MenuTrigger>x</MenuTrigger>
        <MenuContent keepMounted>
          <MenuItem>a</MenuItem>
        </MenuContent>
      </Menu>,
    );
    expect(tag(kept, "menu-content")).toContain('hidden=""');
  });

  test("the popup is the overlay level: the float surface, one shadow, the contrast edge, the popup layer", () => {
    const classes = classesOf(tag(server(basic), "menu-content"));
    for (const name of [
      "ok-popup",
      "ok-text",
      "ok-edge-contrast",
      "z-(--ok-z-popup)",
      "bg-(--ok-surface-float)",
      "text-popover-foreground",
      "shadow-lg",
      "rounded-(--ok-radius-surface)",
      "max-h-(--available-height)",
      "p-(--ok-menu-pad)",
      "[--ok-menu-pad:var(--ok-space-stack-xs)]",
      "[--ok-radius-outer:var(--ok-radius-surface)]",
      "[--ok-inset:var(--ok-menu-pad)]",
      "[--ok-popup-duration:var(--ok-dur-menu)]",
    ]) {
      expect(classes).toContain(name);
    }
    // No look, no depth, no always-on edge and no swap of the surface.
    expect(classes).not.toContain("bg-popover");
    expect(classes).not.toContain("border");
    expect(classes).not.toContain("border-transparent");
    expect(attr(tag(server(basic), "menu-content"), "data-variant")).toBeUndefined();
  });

  test("a row is on the row ladder, takes its padding and gap from the tokens and the nested radius", () => {
    const row = classesOf(/<div[^>]*role="menuitem"[^>]*>/.exec(server(basic))![0]);
    for (const name of [
      "min-h-(--ok-menu-row)",
      "px-(--ok-menu-px)",
      "gap-(--ok-menu-gap)",
      "rounded-inner",
    ]) {
      expect(row).toContain(name);
    }
    expect(row.some((name) => name.startsWith("rounded-["))).toBe(false);
    // Three sizes, the row ladder: 28, 32 and 36.
    const rows = (size?: "sm" | "default" | "lg") =>
      classesOf(
        tag(
          server(
            <Menu defaultOpen size={size}>
              <MenuTrigger>x</MenuTrigger>
              <MenuContent>
                <MenuItem>a</MenuItem>
              </MenuContent>
            </Menu>,
          ),
          "menu-content",
        ),
      );
    expect(rows()).toContain("[--ok-menu-row:var(--ok-row-md)]");
    expect(rows("sm")).toContain("[--ok-menu-row:var(--ok-row-sm)]");
    expect(rows("lg")).toContain("[--ok-menu-row:var(--ok-row-lg)]");
    expect(rows("sm")).toContain("ok-step-xs");
    expect(rows("lg")).toContain("ok-step-base");
  });

  test("the highlight is one fill step in every row, and a checked row is told by its mark first", () => {
    const html = server(
      <Menu defaultOpen>
        <MenuTrigger>x</MenuTrigger>
        <MenuContent>
          <MenuItem>a</MenuItem>
          <MenuCheckboxItem value="b" defaultChecked>
            b
          </MenuCheckboxItem>
          <MenuSub>
            <MenuSubTrigger>c</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>d</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>,
    );
    for (const row of html.match(/<div[^>]*role="menuitem[^"]*"[^>]*>/g)!) {
      const classes = classesOf(row);
      expect(classes).toContain("data-highlighted:bg-(--ok-fill-2)");
      expect(classes).not.toContain("data-highlighted:bg-accent");
      expect(classes).not.toContain("focus:bg-accent");
    }
    expect(classesOf(/<div[^>]*role="menuitemcheckbox"[^>]*>/.exec(html)![0])).toContain(
      "data-checked:font-medium",
    );
    expect(source).not.toMatch(/bg-accent/);
  });

  test("a sheet fills the width, loses its lower corners, shows a handle and rows as tall as a finger", () => {
    const html = server(basic);
    const classes = classesOf(tag(html, "menu-content"));
    for (const name of [
      "data-[presentation=sheet]:w-full",
      "data-[presentation=sheet]:max-w-none",
      "data-[presentation=sheet]:rounded-b-none",
      "data-[presentation=sheet]:before:bg-(--ok-fill-4)",
      "data-[presentation=sheet]:[--ok-menu-pad:var(--ok-space-inset-xs)]",
    ]) {
      expect(classes).toContain(name);
    }
    expect(classes).not.toContain("data-[presentation=sheet]:shadow-none");
    expect(classesOf(/<div[^>]*role="menuitem"[^>]*>/.exec(html)![0])).toContain(
      "group-data-[presentation=sheet]/popup:min-h-(--ok-hit-min)",
    );
  });

  test("presentation is auto by default, so a small touch screen gets a sheet and the server a popup", () => {
    expect(attr(tag(server(basic), "menu-content"), "data-presentation")).toBe("popover");
    expect(source).toMatch(/presentation = "auto"/);
  });

  test("a className after the defaults replaces a conflicting default", () => {
    const html = server(
      <Menu defaultOpen>
        <MenuTrigger>x</MenuTrigger>
        <MenuContent className="p-2 min-w-72">
          <MenuItem>a</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const classes = classesOf(tag(html, "menu-content"));
    expect(classes).toContain("p-2");
    expect(classes).not.toContain("p-(--ok-menu-pad)");
    expect(classes).toContain("min-w-72");
  });

  test("a shortcut is the Kbd caps of its keys at the end of the row, and sets aria-keyshortcuts", () => {
    const html = server(basic);
    const item = /<div[^>]*role="menuitem"[^>]*aria-keyshortcuts="Control\+S"[^>]*>/.exec(html);
    expect(item).not.toBeNull();
    // The SDK's own text for the keys is left out of sight, and the caps stand in for it.
    expect(classesOf(item![0])).toContain("[&_[data-slot=menu-shortcut]]:hidden");
    const keys = tag(html, "menu-shortcut-keys");
    expect(keys).toContain('data-slot="menu-shortcut-keys"');
    expect(classesOf(keys)).toContain("ms-auto");
    expect(html).toContain("<kbd");
    // The label takes the rest of the row, so the keys are at its end whatever else is in it.
    expect(html).toContain(
      '<span class="flex min-w-0 flex-1 items-center gap-(--ok-menu-gap)">Save</span>',
    );
    expect(html).not.toMatch(/[٠-٩۰-۹]/);
  });

  test("a destructive item is red and carries data-agent-confirm in the language of the page", () => {
    const html = server(basic);
    const item = /<div[^>]*data-destructive=""[^>]*>/.exec(html)![0];
    expect(item).toContain(`data-agent-confirm="${en.confirmByPerson}"`);
    expect(classesOf(item)).toContain("data-destructive:text-destructive");
    expect(html.match(/data-agent-confirm/g)).toHaveLength(1);
    const arabic = server(<MessagesProvider lang="ar">{basic}</MessagesProvider>);
    expect(arabic).toContain(`data-agent-confirm="${ar.confirmByPerson}"`);
  });

  test("checkbox and radio items are menu items that say whether they are checked, with a mark at the start", () => {
    const html = server(
      <Menu defaultOpen>
        <MenuTrigger>View</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem value="bar" defaultChecked>
            Status bar
          </MenuCheckboxItem>
          <MenuCheckboxItem value="map">Minimap</MenuCheckboxItem>
          <MenuRadioGroup defaultValue="b">
            <MenuGroupLabel>Position</MenuGroupLabel>
            <MenuRadioItem value="a">Top</MenuRadioItem>
            <MenuRadioItem value="b">Bottom</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>,
    );
    expect(html.match(/role="menuitemcheckbox"[^>]*aria-checked="(true|false)"/g)).toEqual([
      'role="menuitemcheckbox" id="ui-sdk-_R_0_-item-bar" tabindex="-1" aria-checked="true"',
      'role="menuitemcheckbox" id="ui-sdk-_R_0_-item-map" tabindex="-1" aria-checked="false"',
    ]);
    expect(html).toContain('role="menuitemradio"');
    expect(html).toContain('role="group"');
    const mark = tag(html, "menu-item-indicator");
    expect(classesOf(mark)).toContain("start-(--ok-menu-px)");
    expect(classesOf(mark)).toContain("size-(--ok-menu-icon)");
    expect(classesOf(mark)).toContain("absolute");
    // The row leaves room at the start for the mark.
    const row = /<div[^>]*role="menuitemcheckbox"[^>]*>/.exec(html)![0];
    expect(classesOf(row)).toContain("ps-(--ok-menu-inset)");
  });

  test("a group label is the group's name and an alias is exported", () => {
    expect(MenuLabel).toBe(MenuGroupLabel);
    const html = server(
      <Menu defaultOpen>
        <MenuTrigger>x</MenuTrigger>
        <MenuContent>
          <MenuGroup>
            <MenuGroupLabel inset>Team</MenuGroupLabel>
            <MenuItem>Members</MenuItem>
          </MenuGroup>
        </MenuContent>
      </Menu>,
    );
    const label = tag(html, "menu-group-label");
    expect(classesOf(label)).toContain("ps-(--ok-menu-inset)");
    expect(classesOf(label)).toContain("text-muted-foreground");
  });

  test("a separator reaches the edges of the popup whatever its padding is", () => {
    const html = server(basic);
    expect(classesOf(tag(html, "menu-separator"))).toContain("-mx-(--ok-menu-pad)");
  });

  test("an icon is skipped by screen readers, and a menu with icons lines the other rows up", () => {
    const html = server(
      <Menu defaultOpen>
        <MenuTrigger>x</MenuTrigger>
        <MenuContent>
          <MenuItem>
            <MenuItemIcon>
              <svg />
            </MenuItemIcon>
            With
          </MenuItem>
          <MenuItem>Without</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const row = /<div[^>]*role="menuitem"[^>]*>/.exec(html)![0];
    expect(classesOf(row)).toContain(
      "group-data-has-icons/popup:[&:not([data-has-icon])]:ps-(--ok-menu-inset)",
    );
    expect(tag(html, "menu-item-icon")).toContain('aria-hidden="true"');
  });

  test("a submenu trigger is a menu item that opens a menu, with an arrow that mirrors in right-to-left text", () => {
    const html = server(
      <Menu defaultOpen>
        <MenuTrigger>x</MenuTrigger>
        <MenuContent>
          <MenuSub>
            <MenuSubTrigger>More</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>In</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>,
    );
    const sub = /<div[^>]*aria-haspopup="menu"[^>]*>/.exec(html)![0];
    expect(sub).toContain('role="menuitem"');
    expect(sub).toContain('aria-expanded="false"');
    expect(html).toContain('data-ok-mirror="true"');
    expect(classesOf(/<svg[^>]*data-ok-mirror[^>]*>/.exec(html)![0])).toContain("ms-auto");
  });

  test("a submenu in the data is drawn with the same parts", () => {
    const items: MenuData = [
      { value: "open", label: "Open…", shortcut: "mod+o" },
      { type: "separator" },
      { type: "checkbox", value: "bar", label: "Toolbar", defaultChecked: true },
      {
        type: "radio-group",
        name: "sort",
        label: "Sort by",
        defaultValue: "a",
        items: [{ value: "a", label: "Name" }],
      },
      { type: "submenu", label: "Share", items: ["Email"] },
    ];
    const html = server(
      <Menu defaultOpen items={items}>
        <MenuTrigger>File</MenuTrigger>
        <MenuContent />
      </Menu>,
    );
    expect(html).toContain("Open…");
    expect(html).toContain('role="menuitemcheckbox"');
    expect(html).toContain('role="menuitemradio"');
    expect(html).toContain("Share");
    // They are the styled parts, not the bare ones of the SDK.
    expect(html).toContain("rounded-inner");
  });

  test("the arrow is there only when asked for, and a panel with one cannot clip it", () => {
    expect(server(basic)).not.toContain('data-slot="menu-arrow"');
    const html = server(
      <Menu defaultOpen>
        <MenuTrigger>x</MenuTrigger>
        <MenuContent arrow>
          <MenuItem>a</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const arrow = tag(html, "menu-arrow");
    expect(arrow).toContain('aria-hidden="true"');
    const classes = classesOf(arrow);
    // Its own direction is left to right, so its offsets are the edge's whatever the page is.
    expect(classes).toContain("[direction:ltr]");
    expect(classes).toContain("group-data-[side=bottom]/popup:start-(--arrow-from)");
    expect(classes).toContain("group-data-[side=left]/popup:top-(--arrow-from)");
    expect(classes).toContain("group-data-[presentation=sheet]/popup:hidden");
    expect(classes).toContain("group-data-nested/popup:hidden");
    const panel = classesOf(tag(html, "menu-content"));
    expect(panel).toContain("overflow-visible");
    expect(panel).not.toContain("overflow-y-auto");
    // The rows scroll in an element inside it.
    expect(html).toContain("overflow-y-auto overscroll-contain");
  });

  test("the popup has no look to choose: the size is the menu's, and the content reads it", () => {
    const rowOf = (element: React.ReactElement) =>
      classesOf(tag(server(element), "menu-content")).find((name) =>
        name.startsWith("[--ok-menu-row"),
      );
    const menu = (props: object) => (
      <Menu defaultOpen {...props}>
        <MenuTrigger>x</MenuTrigger>
        <MenuContent>
          <MenuItem>a</MenuItem>
          <MenuSub>
            <MenuSubTrigger>More</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>b</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
    );
    expect(rowOf(menu({}))).toBe("[--ok-menu-row:var(--ok-row-md)]");
    expect(rowOf(menu({ size: "lg" }))).toBe("[--ok-menu-row:var(--ok-row-lg)]");
    expect(source).not.toMatch(/useFieldLook|POPUP_LOOK|SECONDARY_LOOK|LIT_EDGE|FieldLookProvider/);
    expect(source).not.toContain("data-variant");
  });

  test("a context trigger is an area that opens the menu, and keeps its own props", () => {
    const html = server(
      <Menu>
        <MenuContextTrigger tabIndex={0} className="area" data-x="1">
          Right-click here
        </MenuContextTrigger>
        <MenuContent>
          <MenuItem>a</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const area = tag(html, "menu-context-trigger");
    expect(area).toContain('tabindex="0"');
    expect(area).toContain('data-x="1"');
    expect(classesOf(area)).toContain("area");
  });

  test("the children of the content may be a function of its state", () => {
    const html = server(
      <Menu defaultOpen>
        <MenuTrigger>x</MenuTrigger>
        <MenuContent>
          {(state) => <MenuItem>{state.open ? "open" : "closed"}</MenuItem>}
        </MenuContent>
      </Menu>,
    );
    expect(html).toContain(">open<");
  });

  test("the controllers are the UI SDK's", () => {
    const menu = createMenuController<{ id: number }>();
    expect(typeof menu.open).toBe("function");
    expect(typeof createMenubarController().focus).toBe("function");
  });
});

describe("Menubar on the server (the real UI SDK)", () => {
  const bar = (props: object = {}) => (
    <Menubar {...props}>
      <Menu>
        <MenuTrigger>File</MenuTrigger>
        <MenuContent>
          <MenuItem value="new">New</MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger disabled>Edit</MenuTrigger>
        <MenuContent>
          <MenuItem value="undo">Undo</MenuItem>
        </MenuContent>
      </Menu>
    </Menubar>
  );

  test("the bar is a named menubar, and its triggers are menu items that open menus", () => {
    const html = server(bar({ "aria-label": "Application" }));
    const el = tag(html, "menubar");
    expect(el).toContain('role="menubar"');
    expect(el).toContain('aria-label="Application"');
    expect(attr(el, "data-orientation")).toBe("horizontal");
    const triggers = html.match(/<button[^>]*data-slot="menu-trigger"[^>]*>/g)!;
    expect(triggers).toHaveLength(2);
    for (const trigger of triggers) {
      expect(trigger).toContain('role="menuitem"');
      expect(trigger).toContain('aria-haspopup="menu"');
    }
  });

  test("a bar with no name is named in the language of the page", () => {
    expect(attr(tag(server(bar()), "menubar"), "aria-label")).toBe(en.menubar);
    expect(
      attr(
        tag(server(<MessagesProvider lang="ar">{bar()}</MessagesProvider>), "menubar"),
        "aria-label",
      ),
    ).toBe(ar.menubar);
    // A bar named by another element keeps that name.
    const labelled = tag(server(bar({ "aria-labelledby": "title" })), "menubar");
    expect(labelled).toContain('aria-labelledby="title"');
    expect(labelled).not.toContain("aria-label=");
  });

  test("it is one tab stop: the first trigger takes Tab and the others do not", () => {
    const html = server(bar());
    const triggers = html.match(/<button[^>]*data-slot="menu-trigger"[^>]*>/g)!;
    expect(triggers[0]).toContain('tabindex="0"');
    expect(triggers[1]).toContain('tabindex="-1"');
  });

  test("a trigger in the bar is a control of the ladder, and fills one step while its menu is open", () => {
    const html = server(bar());
    const trigger = classesOf(/<button[^>]*data-slot="menu-trigger"[^>]*>/.exec(html)![0]);
    expect(trigger).toContain("data-open:bg-(--ok-fill-2)");
    expect(trigger).toContain("rounded-inner");
    expect(trigger).toContain("h-(--ok-control-md)");
    expect(trigger).toContain("px-(--ok-control-md-px)");
    expect(trigger).toContain("gap-(--ok-control-md-gap)");
    expect(trigger).toContain("focus-visible:outline-(--ok-mark)");
    expect(trigger).not.toContain("data-open:bg-accent");
    const el = classesOf(tag(html, "menubar"));
    expect(el).toContain("rounded-(--ok-radius-surface)");
    expect(el).toContain("p-(--ok-menu-bar-pad)");
    expect(el).toContain("[--ok-inset:var(--ok-menu-bar-pad)]");
    expect(el).toContain("data-[orientation=vertical]:flex-col");
    // Outside a bar a trigger has no look of its own: a Button brings it.
    const alone = classesOf(tag(server(basic), "menu-trigger"));
    expect(alone).not.toContain("h-(--ok-control-md)");
  });

  test("a bar has the six sizes of the control ladder, and a soft or a bare box", () => {
    const height = (size: string) =>
      classesOf(/<button[^>]*data-slot="menu-trigger"[^>]*>/.exec(server(bar({ size })))![0]);
    expect(height("xs")).toContain("h-(--ok-control-xs)");
    expect(height("sm")).toContain("h-(--ok-control-sm)");
    expect(height("lg")).toContain("h-(--ok-control-lg)");
    expect(height("xl")).toContain("h-(--ok-control-xl)");
    expect(height("2xl")).toContain("h-(--ok-control-2xl)");
    const soft = classesOf(tag(server(bar()), "menubar"));
    expect(soft).toContain("bg-secondary");
    expect(soft).toContain("[--ok-menu-bar-pad:var(--ok-space-stack-xs)]");
    const bare = classesOf(tag(server(bar({ surface: "bare" })), "menubar"));
    expect(bare).toContain("bg-transparent");
    expect(bare).toContain("[--ok-menu-bar-pad:0px]");
    expect(bare).not.toContain("bg-secondary");
  });

  test("orientation and disabled reach the element", () => {
    const html = server(bar({ orientation: "vertical", disabled: true }));
    const el = tag(html, "menubar");
    expect(attr(el, "data-orientation")).toBe("vertical");
    expect(el).toContain('data-disabled=""');
    expect(attr(el, "data-variant")).toBeUndefined();
  });

  test("a menu in the bar is the overlay level like any other, whatever the bar's box is", () => {
    const element = (surface: "soft" | "bare") => (
      <Menubar surface={surface}>
        <Menu defaultOpen>
          <MenuTrigger>File</MenuTrigger>
          <MenuContent>
            <MenuItem>a</MenuItem>
          </MenuContent>
        </Menu>
      </Menubar>
    );
    for (const surface of ["soft", "bare"] as const) {
      const classes = classesOf(tag(server(element(surface)), "menu-content"));
      expect(classes).toContain("bg-(--ok-surface-float)");
      expect(classes).toContain("shadow-lg");
    }
  });
});

describe("NavigationMenu on the server (the real UI SDK)", () => {
  const nav = (props: object = {}, content: object = {}) => (
    <NavigationMenu {...props}>
      <NavigationMenuList>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
          <NavigationMenuContent {...content}>
            <ul>
              <li>
                <NavigationMenuLink href="/docs" current>
                  Introduction
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/docs/components">Components</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );

  test("it is a named nav landmark with a list, a disclosure button and links, not a menu", () => {
    const html = server(nav({ "aria-label": "Site" }));
    const root = tag(html, "navigation-menu");
    expect(root).toContain("<nav");
    expect(root).toContain('aria-label="Site"');
    expect(html).toContain("<ul");
    const trigger = tag(html, "navigation-menu-trigger");
    expect(trigger).toContain("<button");
    expect(trigger).toContain('aria-expanded="false"');
    expect(html).not.toContain('role="menu"');
    expect(html).toContain('href="/docs/components"');
  });

  test("a bar with no name is named in the language of the page", () => {
    const html = server(nav());
    expect(attr(tag(html, "navigation-menu"), "aria-label")).toBe(en.navigationMenu);
    const arabic = server(<MessagesProvider lang="ar">{nav()}</MessagesProvider>);
    expect(attr(tag(arabic, "navigation-menu"), "aria-label")).toBe(ar.navigationMenu);
  });

  test("the list goes along the bar, and a vertical menu goes down it", () => {
    expect(tag(server(nav()), "navigation-menu-list")).toContain('data-orientation="horizontal"');
    const vertical = server(nav({ orientation: "vertical" }));
    expect(tag(vertical, "navigation-menu-list")).toContain('data-orientation="vertical"');
    expect(tag(vertical, "navigation-menu")).toContain('data-orientation="vertical"');
  });

  test("a trigger is a flat button with an arrow that follows the orientation", () => {
    const classes = classesOf(tag(server(nav()), "navigation-menu-trigger"));
    expect(classes).toContain("ok-hover");
    expect(classes).toContain("ok-press");
    expect(classes).toContain("data-open:bg-(--ok-fill-2)");
    expect(classes).toContain("h-(--ok-control-md)");
    expect(classes).toContain("focus-visible:outline-(--ok-mark)");
    expect(server(nav())).toContain("data-ok-icon");
    const bare = server(
      <NavigationMenu aria-label="x">
        <NavigationMenuList>
          <NavigationMenuItem value="a">
            <NavigationMenuTrigger chevron={false}>Plain</NavigationMenuTrigger>
            <NavigationMenuContent>Panel</NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    expect(bare).not.toContain("data-ok-icon");
  });

  test("a link at the top of the bar is an item, and the current page's link says so", () => {
    const open = server(nav({ defaultValue: "guides", viewport: false }));
    const html = server(nav());
    const top = html.match(/<a[^>]*href="\/docs\/components"[^>]*>/)![0];
    expect(top).toContain("ok-hover");
    expect(top).toContain("data-current:bg-(--ok-fill-2)");
    expect(top).not.toContain("aria-current");
    const current = open.match(/<a[^>]*href="\/docs"[^>]*>/)![0];
    expect(current).toContain('aria-current="page"');
    expect(current).toContain("data-current");
  });

  test("an open panel renders its links, in the viewport by default", () => {
    const html = server(nav({ defaultValue: "guides" }));
    expect(html).toContain('data-slot="navigation-menu-viewport"');
    expect(html).toContain("Introduction");
    const viewport = tag(html, "navigation-menu-viewport");
    expect(viewport).toContain('data-open=""');
    const classes = classesOf(viewport);
    expect(classes).toContain("w-(--viewport-width)");
    expect(classes).toContain("h-(--viewport-height)");
    expect(classes).toContain("overflow-hidden");
  });

  test("viewport={false} gives each panel a popup of its own, on the overlay surface", () => {
    const html = server(nav({ defaultValue: "guides", viewport: false }));
    expect(html).not.toContain('data-slot="navigation-menu-viewport"');
    const content = tag(html, "navigation-menu-content");
    const classes = classesOf(content);
    expect(classes).toContain("group/panel");
    expect(classes).toContain("[--ok-menu-row:var(--ok-row-md)]");
    expect(attr(content, "data-variant")).toBeUndefined();
  });

  test("a menu inside a panel is nested: no second landmark and no viewport", () => {
    const html = server(
      <>
        <NavigationMenu aria-label="Main" defaultValue="outer">
          <NavigationMenuList>
            <NavigationMenuItem value="outer">
              <NavigationMenuTrigger>Outer</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenu orientation="vertical" aria-label="ignored">
                  <NavigationMenuList>
                    <NavigationMenuItem value="inner">
                      <NavigationMenuTrigger>Inner</NavigationMenuTrigger>
                      <NavigationMenuContent>Deep</NavigationMenuContent>
                    </NavigationMenuItem>
                  </NavigationMenuList>
                </NavigationMenu>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </>,
    );
    expect(html.match(/<nav/g)).toHaveLength(1);
    expect(html.match(/data-slot="navigation-menu-viewport"/g)).toHaveLength(1);
    expect(html).toContain("data-nested");
    const inner = html.match(/<[a-z]+[^>]*data-slot="navigation-menu-trigger"[^>]*>Inner/)![0];
    expect(inner).toContain("flex-1");
  });

  test("an icon in a link is skipped by screen readers", () => {
    const html = server(
      <NavigationMenu aria-label="x" defaultValue="a" viewport={false}>
        <NavigationMenuList>
          <NavigationMenuItem value="a">
            <NavigationMenuTrigger>A</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="/a">
                <NavigationMenuLinkIcon mirror>*</NavigationMenuLinkIcon>
                Alpha
              </NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    const icon = tag(html, "navigation-menu-link-icon");
    expect(icon).toContain('aria-hidden="true"');
    expect(icon).toContain("data-mirror");
  });

  test("the indicator is drawn only when asked for, and it uses the side the page reads from", () => {
    expect(server(nav())).not.toContain('data-slot="navigation-menu-indicator"');
    const html = server(nav({ indicator: { followHover: true } }));
    const classes = classesOf(tag(html, "navigation-menu-indicator"));
    expect(classes).toContain("ltr:start-(--active-item-left)");
    expect(classes).toContain("rtl:start-(--active-item-right)");
  });

  test("a panel draws one gliding bar, and its links are the rows it moves to", () => {
    const html = server(nav({ defaultValue: "guides" }));
    const host = tag(html, "navigation-menu-glide");
    const hostClasses = classesOf(host);
    expect(hostClasses).toContain("relative");
    expect(hostClasses).toContain("motion-safe:[--ok-menu-nav-hover:transparent]");
    const bar = tag(html, "navigation-menu-glide-bar");
    expect(bar).toContain('aria-hidden="true"');
    expect(bar).not.toContain("data-on=");
    const barClasses = classesOf(bar);
    expect(barClasses).toContain("start-0");
    expect(barClasses).toContain("bg-(--ok-menu-nav-hl)");
    expect(barClasses).toContain("rounded-inner");
    expect(barClasses).toContain("motion-reduce:hidden");
    expect(barClasses).toContain("transition-[translate,width,height,opacity]");
    expect(barClasses).toContain("duration-(--ok-dur-menu)");
    const link = html.match(/<a[^>]*href="\/docs"[^>]*>/)![0];
    expect(link).toContain("data-glide-row");
    // The link's own highlight goes through the variable the glide turns off, and is not `accent`.
    expect(link).toContain("hover:bg-(--ok-menu-nav-hover,var(--ok-menu-nav-hl))");
    expect(link).not.toContain("hover:bg-accent");
    expect(link).toContain("data-current");
  });

  test("the highlight is one fill step, the same on the bar, the panels and the viewport", () => {
    const html = server(nav({ defaultValue: "guides" }));
    const hl = "[--ok-menu-nav-hl:var(--ok-fill-2)]";
    expect(classesOf(tag(html, "navigation-menu"))).toContain(hl);
    expect(classesOf(tag(html, "navigation-menu-glide"))).toContain(hl);
    expect(classesOf(tag(html, "navigation-menu-viewport"))).toContain(hl);
    expect(source).not.toMatch(/color-mix\(in_oklab,var\(--foreground\)/);
  });

  test("glide={false} draws no bar and leaves each link its own background", () => {
    const html = server(nav({ defaultValue: "guides", glide: false }));
    expect(html).not.toContain("navigation-menu-glide-bar");
    expect(html).toContain("hover:bg-(--ok-menu-nav-hover,var(--ok-menu-nav-hl))");
  });

  test("keyboard focus is always drawn in the text color, and the arrow follows the trigger's state", () => {
    const html = server(nav({ defaultValue: "guides", viewport: false }));
    const trigger = classesOf(tag(html, "navigation-menu-trigger"));
    expect(trigger).toContain("focus-visible:outline-(--ok-mark)");
    expect(trigger).toContain("[--ok-ring-color:var(--foreground)]");
    expect(trigger).toContain("forced-colors:[--ok-ring-color:Highlight]");
    const link = html.match(/<a[^>]*href="\/docs"[^>]*>/)![0];
    expect(link).toContain("[--ok-ring-color:var(--foreground)]");
    expect(link).toContain("focus-visible:-outline-offset-2");
    const arrow = html.match(/<svg[^>]*data-ok-icon[^>]*>/)![0];
    expect(arrow).toContain("group-focus-visible/trigger:text-foreground");
    expect(arrow).toContain("group-data-open/trigger:text-foreground");
    expect(arrow).toContain("transition-[transform,color]");
  });

  test("the corners inside a panel are the panel's minus its padding, from the two tokens of rounded-inner", () => {
    const html = server(nav({ defaultValue: "guides" }));
    const viewport = classesOf(tag(html, "navigation-menu-viewport"));
    expect(viewport).toContain("rounded-(--ok-radius-surface)");
    expect(viewport).toContain("[--ok-radius-outer:var(--ok-radius-surface)]");
    expect(viewport).toContain("[--ok-inset:var(--ok-menu-pad)]");
    expect(viewport).toContain("z-(--ok-z-popup)");
    expect(viewport).toContain("bg-(--ok-surface-float)");
    expect(viewport).toContain("shadow-lg");
    // The bar, a link and a nested trigger take the one utility, not a radius of their own.
    expect(classesOf(tag(html, "navigation-menu-glide-bar"))).toContain("rounded-inner");
    expect(html.match(/<a[^>]*href="\/docs"[^>]*>/)![0]).toContain("rounded-inner");
    expect(source).not.toMatch(/--ok-row-radius|--ok-panel-radius/);
  });

  test("a link at the top of the bar is not a row of a panel", () => {
    const html = server(nav());
    const top = html.match(/<a[^>]*href="\/docs\/components"[^>]*>/)![0];
    expect(top).not.toContain("data-glide-row");
  });

  test("the bar is placed from layout and mirrored in RTL, and it listens for the pointer and focus", () => {
    // Offsets, not bounding boxes, because a panel that is scaling in changes the boxes.
    expect(source).toContain("offsetLeft");
    expect(source).toContain("offsetTop");
    expect(source).not.toMatch(/getBoundingClientRect/);
    expect(source).toContain('=== "rtl"');
    expect(source).toContain('"pointerover"');
    expect(source).toContain('"pointerleave"');
    expect(source).toContain('"focusin"');
    expect(source).toContain(":focus-visible");
    // The first placement after it was hidden has no travel.
    expect(source).toContain('setAttribute("data-instant"');
  });

  test("the controller is the UI SDK's", () => {
    const controller = createNavigationMenuController();
    expect(typeof controller.setValue).toBe("function");
    expect(typeof controller.close).toBe("function");
    expect(typeof controller.focus).toBe("function");
    expect(typeof controller.isOpen).toBe("function");
    expect(typeof controller.getValue).toBe("function");
  });
});

describe("shipped source", () => {
  test("no part forces a direction: the SDK flips its own submenus and arrow keys", () => {
    expect(source).not.toMatch(/dir=["']ltr["']/);
    expect(source).not.toMatch(/dir=["']rtl["']/);
  });

  test("every corner comes from a radius token, and a row's is the popup's minus its padding", () => {
    expect(source).not.toMatch(/rounded-\[\d/);
    expect(source).not.toMatch(/rounded-(sm|md|lg|xl|2xl|3xl)\b/);
    for (const match of source.matchAll(/rounded-\[([^\]]+)\]/g)) {
      expect(match[1]).toMatch(/--ok-radius/);
    }
  });

  test("it has no text of its own: the names come from the messages", () => {
    expect(source).toContain("messages.menubar");
    expect(source).toContain("messages.menuPending");
    expect(source).toContain("messages.navigationMenu");
    expect(ar.navigationMenu).toMatch(/[؀-ۿ]/);
    expect(source).toContain("messages.confirmByPerson");
    expect(en.menubar).toBeTruthy();
    expect(ar.menubar).toMatch(/[؀-ۿ]/);
    expect(ar.menuPending).toMatch(/[؀-ۿ]/);
  });

  test("class names are written out in full, never built from a template", () => {
    expect(source).not.toMatch(/className=\{`/);
    expect(source).not.toMatch(/\$\{[^}]*\}[a-z-]*:/);
  });

  test("the Menubar is not an item of its own", () => {
    const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8")) as {
      items: { name: string; files?: { path: string }[] }[];
    };
    expect(registry.items.find((item) => item.name === "menubar")).toBeUndefined();
    const menu = registry.items.find((item) => item.name === "menu")!;
    expect(menu.files?.map((file) => file.path)).toEqual(["registry/okui/components/menu.tsx"]);
    expect(source).toContain("function Menubar(");
  });

  test("the NavigationMenu is a part of this item too, and has no item of its own", () => {
    const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8")) as {
      items: { name: string }[];
    };
    expect(registry.items.find((item) => item.name === "navigation-menu")).toBeUndefined();
    expect(source).toContain("function NavigationMenu<");
    expect(source).toContain("@ui-sdk/react/navigation-menu");
  });

  test("the indicator and the slide use logical properties and the page direction", () => {
    expect(source).toContain("--ok-dir");
    expect(source).not.toMatch(/translate-x-\[calc\(3rem\)\]/);
  });
});
