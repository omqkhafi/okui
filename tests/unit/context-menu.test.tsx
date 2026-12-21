// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  createContextMenuController,
} from "../../registry/okui/components/context-menu";
import { createMenuController } from "../../registry/okui/components/menu";
import { root } from "./helpers/files";

const source = readFileSync(join(root, "registry/okui/components/context-menu.tsx"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const tag = (html: string, slot: string) =>
  new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`).exec(html)![0];
const classesOf = (html: string) => attr(html, "class")!.replaceAll("&amp;", "&").split(" ");

const basic = (
  <ContextMenu defaultOpen>
    <ContextMenuTrigger>Project files</ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuItem value="open">Open</ContextMenuItem>
      <ContextMenuItem value="rename">Rename</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);

describe("Context Menu on the server (the real UI SDK)", () => {
  test("the trigger is a tab stop that opens a menu, and the content is that menu", () => {
    const html = server(basic);
    const trigger = tag(html, "menu-context-trigger");
    expect(trigger).toContain('tabindex="0"');
    expect(classesOf(trigger)).toContain("ok-focus-ring");
    const content = tag(html, "menu-content");
    expect(content).toContain('role="menu"');
    expect(html.match(/role="menuitem"/g)).toHaveLength(2);
  });

  test("a context menu is always a popup, never a sheet", () => {
    const html = server(basic);
    expect(tag(html, "menu-content")).toContain('data-presentation="popover"');
    expect(source).toContain('presentation="popover"');
    expect(source).not.toMatch(/presentation\?:/);
  });

  test("the trigger keeps its own props, and a caller can take it out of the tab order", () => {
    const html = server(
      <ContextMenu>
        <ContextMenuTrigger tabIndex={-1} className="area" data-x="1">
          Right-click here
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Open</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    const area = tag(html, "menu-context-trigger");
    expect(area).toContain('tabindex="-1"');
    expect(area).toContain('data-x="1"');
    expect(classesOf(area)).toContain("area");
    expect(classesOf(area)).toContain("ok-focus-ring");
  });

  test("the controller is the Menu's", () => {
    expect(createContextMenuController).toBe(createMenuController);
  });

  test("the file is a dedicated API over Menu, with no look of its own", () => {
    expect(source).toContain('from "@/components/okui/menu"');
    expect(source).not.toMatch(/from "@ui-sdk\/react/);
    expect(source).not.toMatch(/shadow-|border-dashed|variant="destructive"/);
  });
});
