// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import { commandFilter } from "../../registry/okui/components/command";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
  TriggerMenuStatus,
  createTriggerMenuController,
  textFieldAdapter,
} from "../../registry/okui/components/trigger-menu";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { searchFilter } from "../../registry/okui/lib/search";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

const source = readFileSync(join(root, "registry/okui/components/trigger-menu.tsx"), "utf8");
// What the server sends: the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const classesOf = (html: string) => attr(html, "class")!.replaceAll("&amp;", "&").split(" ");

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
];

const basic = (props: object = {}, input: object = {}) => (
  <TriggerMenu triggers={[{ char: "@", items: people }]} {...props}>
    <TriggerMenuInput aria-label="Message" {...input} />
  </TriggerMenu>
);

describe("TriggerMenu on the server (the real UI SDK)", () => {
  test("a multi-line field is a Textarea that stays a textbox, with the field's classes", () => {
    const html = server(basic());
    const field = /<textarea[^>]*>/.exec(html)![0];
    expect(attr(field, "aria-label")).toBe("Message");
    expect(field).not.toContain("aria-expanded");
    expect(field).toContain('data-variant="soft"');
    expect(classesOf(field)).toContain("rounded-(--ok-radius-control)");
    expect(classesOf(field)).toContain("w-80");
    expect(field).toContain('dir="auto"');
  });

  test("multiline={false} is an Input that announces a list of suggestions", () => {
    const html = server(basic({}, { multiline: false }));
    const field = /<input[^>]*>/.exec(html)![0];
    expect(field).toContain('aria-haspopup="listbox"');
    expect(field).toContain('aria-autocomplete="list"');
    expect(field).toContain('data-slot="input"');
    expect(html).not.toContain("<textarea");
  });

  test("the field takes the width, the size and the variant of a Textarea or an Input", () => {
    const wide = /<textarea[^>]*>/.exec(server(basic({}, { fullWidth: true })))![0];
    expect(classesOf(wide)).toContain("w-full");
    const small = /<textarea[^>]*>/.exec(server(basic({ size: "sm" })))![0];
    expect(classesOf(small)).toContain("min-h-[calc(var(--ok-textarea-min)*0.875)]");
    const soft = /<textarea[^>]*>/.exec(server(basic({ variant: "soft" })))![0];
    expect(soft).toContain('data-variant="soft"');
    // The field's own props win over the TriggerMenu's.
    const own = /<textarea[^>]*>/.exec(server(basic({ variant: "soft" }, { variant: "bare" })))![0];
    expect(own).toContain('data-variant="bare"');
  });

  test("a provider sets the look, and an unnamed look is soft without a halo", () => {
    const wrapped = server(
      <FieldLookProvider variant="soft" focusRing>
        {basic()}
      </FieldLookProvider>,
    );
    expect(server(basic({ variant: "soft", focusRing: true }))).toBe(wrapped);
  });

  test("a status line is drawn for you, hidden from sight and polite", () => {
    const html = server(basic());
    const status = /<div[^>]*data-slot="trigger-menu-status"[^>]*>/.exec(html)![0];
    expect(classesOf(status)).toContain("sr-only");
    expect(status).toContain('aria-live="polite"');
  });

  test("a status of your own replaces the one it would draw, and can be visible", () => {
    const html = server(
      <TriggerMenu triggers={[{ char: "@", items: people }]}>
        <TriggerMenuInput aria-label="Message" />
        <TriggerMenuStatus visible />
      </TriggerMenu>,
    );
    expect(html.match(/data-slot="trigger-menu-status"/g)).toHaveLength(1);
    const status = /<div[^>]*data-slot="trigger-menu-status"[^>]*>/.exec(html)![0];
    expect(classesOf(status)).not.toContain("sr-only");
  });

  test("with no children it draws the field itself", () => {
    expect(server(<TriggerMenu triggers={[{ char: "@", items: people }]} />)).toContain(
      "<textarea",
    );
  });

  test("closed, the list draws nothing, and composed parts do not break the server render", () => {
    const html = server(
      <TriggerMenu triggers={[{ char: "@" }]}>
        <TriggerMenuInput aria-label="Message" />
        <TriggerMenuContent>
          <TriggerMenuEmpty />
          <TriggerMenuList>
            <TriggerMenuItem value="a">A</TriggerMenuItem>
          </TriggerMenuList>
        </TriggerMenuContent>
      </TriggerMenu>,
    );
    expect(html).not.toContain('data-slot="trigger-menu-content"');
    expect(html).not.toContain('role="option"');
  });
});

describe("search", () => {
  test("the default filter of a trigger is the one a Command uses", () => {
    expect(commandFilter).toBe(searchFilter);
    expect(source).toContain('import { searchFilter } from "@/lib/okui/search"');
    expect(source).toContain('"filter" in trigger ? trigger');
    expect(source).toContain("filter: searchFilter");
  });

  test("a name typed without the hamza finds the name written with it", () => {
    expect(searchFilter({ label: "أحمد الغامدي" }, "احمد")).toBeGreaterThan(0);
    expect(searchFilter({ label: "إيمان العتيبي" }, "ايمان")).toBeGreaterThan(0);
    expect(searchFilter({ label: "Inès Moreau" }, "ines")).toBeGreaterThan(0);
    expect(searchFilter({ label: "Hollis Grant" }, "zzz")).toBe(0);
  });
});

describe("messages", () => {
  test("the status and the pending announcement exist in both languages, and the Arabic is Arabic", () => {
    for (const key of ["triggerMenuPending", "triggerMenuError", "triggerMenuKeys"] as const) {
      expect(en[key].length).toBeGreaterThan(0);
      expect(ar[key]).toMatch(/[؀-ۿ]/);
    }
    for (const key of [
      "messages.triggerMenuPending",
      "messages.triggerMenuError",
      "messages.triggerMenuKeys",
      "messages.noResults",
      "messages.resultsCount",
      "messages.loading",
    ]) {
      expect(source).toContain(key);
    }
  });

  test("a TriggerMenu renders in Arabic without error", () => {
    const html = server(<MessagesProvider lang="ar">{basic()}</MessagesProvider>);
    expect(html).toContain("<textarea");
  });
});

describe("the controller and the adapter", () => {
  test("they are the UI SDK's, with their methods", () => {
    const controller = createTriggerMenuController();
    for (const method of [
      "isOpen",
      "setOpen",
      "open",
      "close",
      "getQuery",
      "getMatch",
      "insert",
      "focus",
    ]) {
      expect(typeof (controller as unknown as Record<string, unknown>)[method]).toBe("function");
    }
    expect(typeof textFieldAdapter).toBe("function");
  });
});

describe("shipped source", () => {
  test("it starts with the license line", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0\n")).toBe(true);
  });

  test("no physical direction in a class or a comment, and logical edges are used", () => {
    expect(source).not.toMatch(/\b(left|right)\b/i);
    expect(source).not.toMatch(/(^|[\s"'`:])(ml|mr|pl|pr)-/);
    expect(source).not.toMatch(/text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
    expect(source).toContain("ms-auto");
    expect(source).toContain("group-data-has-icons/list:[&:not([data-has-icon])]:ps-");
    expect(readFileSync("registry/okui/lib/control.ts", "utf8")).toContain("text-start");
  });

  test("every radius comes from a token, and a row's is the nested one", () => {
    expect(source).not.toMatch(/rounded-(none|sm|md|lg|xl|2xl|full)\b/);
    expect(source).not.toMatch(/rounded-[a-z]+-(none|sm|md|lg|xl)\b/);
    expect(source).not.toMatch(/rounded-\[\d/);
    // The panel's corner is the overlay surface's, and a row's is the nested one, from the numbers the body sets.
    expect(source).toContain("LIST_SURFACE");
    expect(source).toContain("LIST_BODY");
    expect(source).not.toMatch(/rounded-\[calc/);
    expect(readFileSync("registry/okui/lib/control.ts", "utf8")).toContain("rounded-inner");
  });

  test("colors are theme tokens, not literals", () => {
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgb\(|\bhsl\(|\boklch\(/);
    expect(source).not.toMatch(/\b(bg|text|border)-(white|black|gray|neutral|zinc|slate)-?\d*/);
  });

  test("the list moves with the shared popup motion, which is a fade under reduced motion", () => {
    expect(source).toContain("ok-popup");
    expect(source).toContain("[--ok-popup-duration:var(--ok-dur-menu)]");
    expect(source).not.toMatch(/from "motion/);
  });

  test("the list is the overlay surface and looks the same whatever the variant of the field", () => {
    expect(source).toContain("LIST_SURFACE");
    expect(source).toContain("LIST_ROW");
    expect(source).toContain("rowSize(");
    // No look of its own: no popup map, no lit edge, no variant on the list.
    expect(source).not.toMatch(
      /POPUP_LOOK|LIT_EDGE|useFieldLook|data-variant=\{variant\}|group-data-\[variant/,
    );
  });

  test("it is built on the Textarea and the Input, and draws icons through Icon", () => {
    expect(source).toContain('from "@/components/okui/textarea"');
    expect(source).toContain('from "@/components/okui/input"');
    expect(source).toContain('from "@/components/okui/icon"');
    expect(source).not.toMatch(/lucide|react-icons|@radix-ui|@base-ui/);
  });

  test("no part of the SDK is forced to a direction: they follow the page", () => {
    expect(source).not.toMatch(/dir="(ltr|rtl)"/);
    expect(source).not.toMatch(/\[direction:/);
  });
});

describe("examples", () => {
  const dir = join(root, "content/examples/trigger-menu");
  const names = readdirSync(dir)
    .filter((file) => file.endsWith(".tsx") && !file.endsWith(".ar.tsx"))
    .map((file) => file.slice(0, -4));

  test("every example has an Arabic twin that is Arabic and shaped the same", () => {
    expect(names.length).toBeGreaterThan(15);
    for (const name of names) {
      const english = readFileSync(join(dir, `${name}.tsx`), "utf8");
      const arabic = readFileSync(join(dir, `${name}.ar.tsx`), "utf8");
      expect(arabic).toMatch(/[؀-ۿ]/);
      expect(english).not.toMatch(/[؀-ۿ]/);
      // The code is the same in both and only the words differ, so what is compared is what the
      // code is made of: the module each import comes from, the parts it draws and its props.
      const parts = (text: string) => ({
        modules: [...text.matchAll(/from "([^"]+)"/g)].map((match) => match[1]),
        tags: [...text.matchAll(/<([A-Z]\w*)/g)].map((match) => match[1]),
        props: [...text.matchAll(/\s([a-zA-Z]+)=\{/g)].map((match) => match[1]),
      });
      expect(parts(arabic)).toEqual(parts(english));
    }
  });

  test("no example writes a physical direction or forces one", () => {
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
      const text = readFileSync(join(dir, file), "utf8");
      expect(text).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|dir="(ltr|rtl)"/);
      expect(text).not.toMatch(/\b(left|right)\b/i);
    }
  });
});
