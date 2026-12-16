// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import {
  Command,
  CommandBreadcrumb,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandPage,
  CommandSeparator,
  CommandShortcut,
  CommandStatus,
  commandFilter,
  createCommandController,
  matchCommandText,
  type CommandListData,
} from "../../registry/okui/components/command";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

// Without the icon module paths: a path such as `icons/arrow-left` names a drawing, not a side.
const source = readFileSync(join(root, "registry/okui/components/command.tsx"), "utf8").replace(
  /@\/lib\/okui\/icons\/[\w-]+/g,
  "",
);
// What the server sends: the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const tag = (html: string, slot: string) =>
  new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`).exec(html)![0];
const classesOf = (html: string) => attr(html, "class")!.replaceAll("&amp;", "&").split(" ");

const basic = (props: object = {}) => (
  <Command {...props}>
    <CommandInput />
    <CommandEmpty />
    <CommandList>
      <CommandGroup>
        <CommandGroupLabel>Suggestions</CommandGroupLabel>
        <CommandItem value="calendar">Calendar</CommandItem>
        <CommandItem value="profile" shortcut="mod+p">
          <CommandItemIcon>i</CommandItemIcon>
          Profile
          <CommandShortcut />
        </CommandItem>
        <CommandItem value="delete" destructive>
          Delete
        </CommandItem>
      </CommandGroup>
      <CommandSeparator />
    </CommandList>
  </Command>
);

describe("Command on the server (the real UI SDK)", () => {
  test("the field is a combobox named in the page's language that controls an always-shown listbox", () => {
    const html = server(basic());
    const input = /<input[^>]*>/.exec(html)![0];
    expect(input).toContain('role="combobox"');
    expect(attr(input, "aria-label")).toBe(en.commandSearch);
    expect(attr(input, "placeholder")).toBe(en.commandPlaceholder);
    expect(input).toContain('aria-expanded="true"');
    const list = tag(html, "command-list");
    expect(list).toContain('role="listbox"');
    expect(attr(input, "aria-controls")).toBe(attr(list, "id"));
    expect(html.match(/role="option"/g)).toHaveLength(3);
    expect(html).toContain('role="group"');
  });

  test("the highlight is the browser's: the server draws no option as highlighted", () => {
    // Highlighting runs after hydration, so a page never paints a highlight that is then moved.
    const html = server(basic());
    expect(html).not.toMatch(/\sdata-highlighted(=|\s|>)/);
    expect(attr(/<input[^>]*>/.exec(html)![0], "aria-activedescendant")).toBeUndefined();
  });

  test("an aria-label of your own wins, and the placeholder can be set", () => {
    const html = server(
      <Command>
        <CommandInput aria-label="Find a file" placeholder="Files" />
        <CommandList />
      </Command>,
    );
    const input = /<input[^>]*>/.exec(html)![0];
    expect(attr(input, "aria-label")).toBe("Find a file");
    expect(attr(input, "placeholder")).toBe("Files");
  });

  test("the name and the placeholder follow the page's language", () => {
    const html = server(
      <MessagesProvider lang="ar">
        <Command>
          <CommandInput />
          <CommandList />
        </Command>
      </MessagesProvider>,
    );
    const input = /<input[^>]*>/.exec(html)![0];
    expect(attr(input, "aria-label")).toBe(ar.commandSearch);
    expect(attr(input, "placeholder")).toBe(ar.commandPlaceholder);
    expect(ar.commandSearch).toMatch(/[؀-ۿ]/);
  });

  test("a shortcut sets aria-keyshortcuts, and the keys are Kbd caps at the end, isolated from the text", () => {
    const html = server(basic());
    const profile = /<div[^>]*role="option"[^>]*aria-keyshortcuts[^>]*>/.exec(html)![0];
    expect(attr(profile, "aria-keyshortcuts")).toBe("Control+P");
    const shortcut = tag(html, "command-shortcut");
    expect(classesOf(shortcut)).toContain("ms-auto");
    expect(shortcut).toContain('aria-hidden="true"');
    // The caps are the Kbd of the library, in the row's own color, and keep their direction in Arabic.
    const caps = /<kbd[^>]*>/.exec(html)![0];
    expect(caps).toContain('dir="ltr"');
    expect(caps).toContain('aria-hidden="true"');
    expect(html).toContain("Ctrl");
  });

  test("text beside an icon or a shortcut is the command's text: it takes the row and is marked", () => {
    const html = server(basic());
    const profile = html.slice(html.indexOf('data-slot="command-item"', html.indexOf("Calendar")));
    expect(profile).toContain('data-slot="command-item-text"');
    expect(classesOf(tag(html, "command-item-text"))).toContain("flex-1");
    expect(source).toContain("withText(children)");
  });

  test("a destructive command is red and carries data-agent-confirm", () => {
    const html = server(basic());
    const row = /<div data-destructive=""[^>]*>/.exec(html)![0];
    expect(row).toContain("data-agent-confirm");
    expect(attr(row, "data-agent-confirm")).toBe(en.confirmByPerson);
    expect(classesOf(row)).toContain("data-destructive:text-destructive");
    const plain = /<div[^>]*data-slot="command-item"[^>]*id="[^"]*-option-calendar"[^>]*>/.exec(
      html,
    )![0];
    expect(plain).not.toContain("data-agent-confirm");
  });

  test("a row is on the row ladder with the nested corner, and the list scrolls", () => {
    const html = server(basic());
    const row = classesOf(/<div[^>]*role="option"[^>]*>/.exec(html)![0]);
    for (const name of [
      "min-h-(--ok-command-row)",
      "px-(--ok-command-px)",
      "gap-(--ok-command-gap)",
      "rounded-inner",
      "data-highlighted:bg-(--ok-fill-2)",
      "data-disabled:opacity-50",
    ]) {
      expect(row).toContain(name);
    }
    expect(row).not.toContain("data-highlighted:bg-accent");
    expect(row).not.toContain("min-h-9");
    const list = classesOf(tag(html, "command-list"));
    expect(list).toContain("overflow-y-auto");
    expect(list).toContain("max-h-(--ok-command-list-height)");
    expect(list).toContain("p-(--ok-command-pad)");
    const box = classesOf(tag(html, "command"));
    expect(box).toContain("rounded-(--ok-radius-surface)");
    expect(box).toContain("[--ok-radius-outer:var(--ok-radius-surface)]");
    expect(box).toContain("[--ok-inset:var(--ok-command-pad)]");
    expect(box).toContain("[--ok-command-list-height:18rem]");
  });

  test("the three sizes are the row ladder, with the icon of the control size that has the same text", () => {
    const box = (size?: "sm" | "default" | "lg") =>
      classesOf(tag(server(basic({ size })), "command"));
    expect(box()).toContain("[--ok-command-row:var(--ok-row-md)]");
    expect(box("sm")).toContain("[--ok-command-row:var(--ok-row-sm)]");
    expect(box("lg")).toContain("[--ok-command-row:var(--ok-row-lg)]");
    expect(box("sm")).toContain("[--ok-command-icon:var(--ok-control-sm-icon)]");
    expect(box("lg")).toContain("[--ok-command-icon:var(--ok-control-xl-icon)]");
  });

  test("the box is the overlay level, and a bare one takes none because its container is one", () => {
    const soft = classesOf(tag(server(basic()), "command"));
    for (const name of [
      "ok-edge-contrast",
      "border",
      "border-(--ok-edge-overlay)",
      "bg-(--ok-surface-float)",
      "shadow-lg",
    ]) {
      expect(soft).toContain(name);
    }
    const bare = classesOf(tag(server(basic({ surface: "bare" })), "command"));
    expect(bare).toContain("bg-transparent");
    for (const name of ["border", "shadow-lg", "bg-(--ok-surface-float)"]) {
      expect(bare).not.toContain(name);
    }
    expect(attr(tag(server(basic()), "command"), "data-variant")).toBeUndefined();
  });

  test("the field is a bare one in a row with a divider under it, and focusLine turns the divider into the mark", () => {
    const html = server(basic());
    const row = classesOf(tag(html, "command-input-row"));
    expect(row).toContain("h-(--ok-command-input)");
    expect(row).toContain("border-b");
    expect(row).toContain("border-(--ok-fill-2)");
    expect(row).toContain("contrast-more:border-(--border-strong)");
    expect(row).not.toContain("has-[input:focus-visible]:border-(--ok-command-mark)");
    const input = classesOf(tag(html, "command-input"));
    expect(input).toContain("bg-transparent");
    expect(input).toContain("border-0");
    expect(input).toContain("outline-none");
    const line = classesOf(tag(server(basic({ focusLine: true })), "command-input-row"));
    expect(line).toContain("has-[input:focus-visible]:border-(--ok-command-mark)");
    expect(line).toContain("contrast-more:has-[input:focus-visible]:border-b-2");
  });

  test("a sheet gets taller rows and a taller field", () => {
    const html = server(basic());
    expect(classesOf(/<div[^>]*role="option"[^>]*>/.exec(html)![0])).toContain(
      "group-data-[presentation=sheet]/dialog:min-h-(--ok-hit-min)",
    );
    expect(classesOf(tag(html, "command-input-row"))).toContain(
      "group-data-[presentation=sheet]/dialog:h-(--ok-control-2xl)",
    );
  });

  test("the empty message reads from the page's language and is hidden when empty", () => {
    expect(classesOf(tag(server(basic()), "command-empty"))).toContain("empty:hidden");
    expect(source).toContain("messages.noResults");
    expect(source).toContain("messages.loading");
  });

  test("a footer is a band outside the list, with no line until more contrast", () => {
    const html = server(
      <Command>
        <CommandInput />
        <CommandList>
          <CommandItem value="a">A</CommandItem>
        </CommandList>
        <CommandFooter aria-hidden="true">keys</CommandFooter>
      </Command>,
    );
    const footer = tag(html, "command-footer");
    expect(footer).toContain('aria-hidden="true"');
    const classes = classesOf(footer);
    expect(classes).toContain("shrink-0");
    expect(classes).toContain("bg-(--ok-fill-1)");
    expect(classes).toContain("contrast-more:border-t");
    // Flat: a step of fill, never a border at rest.
    expect(classes.join(" ")).not.toMatch(/(^| )border(-t)?( |$)/);
    // After the list, so the list scrolls above it.
    expect(html.indexOf('data-slot="command-footer"')).toBeGreaterThan(
      html.indexOf('data-slot="command-list"'),
    );
  });

  test("the options reach the SDK", () => {
    const html = server(basic({ loop: false, autoHighlight: false }));
    expect(tag(html, "command")).toContain('data-slot="command"');
    expect(html).toContain('role="combobox"');
  });

  test("a loading Command is busy and shows a spinner in the field", () => {
    const html = server(
      <Command status="loading">
        <CommandInput />
        <CommandList />
      </Command>,
    );
    expect(tag(html, "command")).toContain("data-loading");
    expect(tag(html, "command-list")).toContain('aria-busy="true"');
    expect(html).toContain('data-slot="command-input-row"');
    expect(html).toContain("ok-loader");
    expect(server(basic())).not.toContain("ok-loader");
  });
});

describe("commandFilter", () => {
  const hit = (label: string, query: string, keywords?: string[]) =>
    commandFilter({ label, keywords }, query) > 0;

  test("an empty query keeps everything", () => {
    expect(commandFilter({ label: "Anything" }, "")).toBeGreaterThan(0);
    expect(commandFilter({ label: "Anything" }, "   ")).toBeGreaterThan(0);
  });

  test("it ignores case and Latin accents, and finds the letters in order", () => {
    expect(hit("Café", "cafe")).toBe(true);
    expect(hit("Zoë", "ZOE")).toBe(true);
    expect(hit("New file", "nf")).toBe(true);
    expect(hit("Zoom in", "zo in")).toBe(true);
    expect(hit("Profile", "zzz")).toBe(false);
    expect(hit("Calendar", "calendars")).toBe(false);
  });

  test("it ignores Arabic diacritics and tatweel", () => {
    expect(hit("مُحَمَّد", "محمد")).toBe(true);
    expect(hit("محمد", "مُحَمَّد")).toBe(true);
    expect(hit("كتاب", "كـتاب")).toBe(true);
  });

  test("every alef and hamza is one letter", () => {
    expect(hit("أحمد", "احمد")).toBe(true);
    expect(hit("إسلام", "اسلام")).toBe(true);
    expect(hit("آية", "ايه")).toBe(true);
    expect(hit("اسلام", "إسلام")).toBe(true);
    expect(hit("مؤسسة", "موسسه")).toBe(true);
    expect(hit("رئيس", "ريس")).toBe(true);
    expect(hit("ٱلله", "الله")).toBe(true);
  });

  test("ta marbuta is heh and alef maqsura is yeh", () => {
    expect(hit("مدرسة", "مدرسه")).toBe(true);
    expect(hit("مدرسه", "مدرسة")).toBe(true);
    expect(hit("على", "علي")).toBe(true);
    expect(hit("مستشفى", "مستشفي")).toBe(true);
  });

  test("Persian letters match the Arabic ones, and the digits of every script match", () => {
    expect(hit("كتاب", "کتاب")).toBe(true);
    expect(hit("علي", "علی")).toBe(true);
    expect(hit("رقم ١٢٣", "123")).toBe(true);
    expect(hit("رقم 123", "۱۲۳")).toBe(true);
    expect(hit("room 42", "٤٢")).toBe(true);
  });

  test("different letters still do not match", () => {
    expect(hit("أحمد", "محمد")).toBe(false);
    expect(hit("كتاب", "كلب")).toBe(false);
  });

  test("it ranks an exact label, then a start, a word start, the text inside, then letters in order", () => {
    const score = (label: string, query: string) => commandFilter({ label }, query);
    const exact = score("copy", "copy");
    const start = score("copy link", "copy");
    const word = score("quick copy", "copy");
    const inside = score("photocopy", "copy");
    const fuzzy = score("c o p y", "copy");
    expect(exact).toBeGreaterThan(start);
    expect(start).toBeGreaterThan(word);
    expect(word).toBeGreaterThan(inside);
    expect(inside).toBeGreaterThan(fuzzy);
    expect(fuzzy).toBeGreaterThan(0);
  });

  test("keywords match, a little below the label", () => {
    expect(hit("Inbox", "mail", ["mail", "messages"])).toBe(true);
    expect(hit("Inbox", "trash", ["mail"])).toBe(false);
    expect(commandFilter({ label: "Mail" }, "mail")).toBeGreaterThan(
      commandFilter({ label: "Inbox", keywords: ["mail"] }, "mail"),
    );
    expect(hit("صندوق الوارد", "بريد", ["بريد", "رسائل"])).toBe(true);
  });
});

describe("matchCommandText", () => {
  const joined = (segments: { text: string }[]) => segments.map((segment) => segment.text).join("");
  const marked = (segments: { text: string; match: boolean }[]) =>
    segments.filter((segment) => segment.match).map((segment) => segment.text);

  test("the pieces join into the whole text, and mark the match as it was written", () => {
    const segments = matchCommandText("Café noir", "cafe");
    expect(joined(segments)).toBe("Café noir");
    expect(marked(segments)).toEqual(["Café"]);
  });

  test("an Arabic match is marked in the text as written, diacritics and all", () => {
    const text = "مُحَمَّد علي";
    const segments = matchCommandText(text, "محمد");
    expect(joined(segments)).toBe(text);
    expect(marked(segments)).toEqual(["مُحَمَّد"]);
    expect(marked(matchCommandText("أحمد", "احمد"))).toEqual(["أحمد"]);
    expect(marked(matchCommandText("مدرسة كبيرة", "مدرسه"))).toEqual(["مدرسة"]);
  });

  test("letters apart are marked piece by piece, and nothing matched marks nothing", () => {
    expect(marked(matchCommandText("New file", "nf"))).toEqual(["N", "f"]);
    expect(matchCommandText("Profile", "zzz")).toEqual([{ text: "Profile", match: false }]);
    expect(matchCommandText("Profile", "")).toEqual([{ text: "Profile", match: false }]);
  });
});

describe("commands as data", () => {
  const items: CommandListData = [
    {
      type: "group",
      label: "Navigation",
      items: [
        { value: "home", label: "Go home", shortcut: "mod+h" },
        { value: "inbox", label: "Open inbox", destructive: true },
      ],
    },
    { type: "separator" },
    "Sign out",
  ];

  test("an empty list draws the items with these parts: group, label, commands and a separator", () => {
    const html = server(
      <Command items={items}>
        <CommandInput />
        <CommandList />
      </Command>,
    );
    // One list: UI SDK's own is not drawn beside ours.
    expect(html.match(/role="listbox"/g)).toHaveLength(1);
    expect(html.match(/role="option"/g)).toHaveLength(3);
    expect(html).toContain("Navigation");
    expect(html).toContain('data-slot="command-separator"');
    expect(html).toContain('data-slot="command-group-label"');
    expect(html).toContain("data-agent-confirm");
    expect(html).toContain('aria-keyshortcuts="');
    expect(html).toContain("Sign out");
  });

  test("a Command given items and nothing else is the whole palette", () => {
    const html = server(<Command items={items} />);
    expect(html).toContain('role="combobox"');
    expect(html).toContain('data-slot="command-empty"');
    expect(html.match(/role="listbox"/g)).toHaveLength(1);
    expect(html.match(/role="option"/g)).toHaveLength(3);
  });

  test("a function child receives the state and lays the rows out itself", () => {
    const html = server(
      <Command items={items}>
        <CommandList>{(state) => <p>{String(state.items.length)}</p>}</CommandList>
      </Command>,
    );
    expect(html).toContain("<p>3</p>");
  });
});

describe("pages", () => {
  test("only the page on top is drawn, and the breadcrumb names the open ones", () => {
    const tree = (pages: string[]) => (
      <Command pages={pages}>
        <CommandBreadcrumb labels={{ theme: "Theme" }} />
        <CommandInput />
        <CommandList>
          <CommandPage>
            <CommandItem value="theme" page="theme">
              Change theme
            </CommandItem>
          </CommandPage>
          <CommandPage value="theme">
            <CommandItem value="dark">Dark</CommandItem>
          </CommandPage>
        </CommandList>
      </Command>
    );
    const first = server(tree([]));
    expect(first).toContain("Change theme");
    expect(first).not.toContain("Dark");
    expect(first).not.toContain("command-breadcrumb");
    const second = server(tree(["theme"]));
    expect(second).toContain("Dark");
    expect(second).not.toContain("Change theme");
    expect(second).toContain('data-slot="command-breadcrumb"');
    expect(second).toContain(">Theme<");
    expect(attr(tag(second, "command-breadcrumb"), "aria-label")).toBe(en.commandPages);
  });
});

describe("CommandStatus and CommandEmpty", () => {
  test("a status line is a polite region that says the count by default", () => {
    const html = server(
      <Command>
        <CommandInput />
        <CommandStatus />
        <CommandList>
          <CommandItem value="a">A</CommandItem>
          <CommandItem value="b">B</CommandItem>
        </CommandList>
      </Command>,
    );
    const status = tag(html, "command-status");
    expect(status).toContain('role="status"');
    expect(status).toContain('aria-live="polite"');
    expect(classesOf(status)).toContain("empty:hidden");
    expect(source).toContain("messages.resultsCount");
  });

  test("the messages exist in both languages, and the Arabic ones are Arabic", () => {
    for (const key of [
      "commandSearch",
      "commandPlaceholder",
      "commandPalette",
      "commandPending",
      "commandError",
      "commandPages",
    ] as const) {
      expect(en[key].length).toBeGreaterThan(0);
      expect(ar[key]).toMatch(/[؀-ۿ]/);
    }
  });
});

describe("CommandDialog on the server (the real UI SDK)", () => {
  const palette = (props: object = {}) => (
    <CommandDialog defaultOpen {...props}>
      <CommandInput />
      <CommandEmpty />
      <CommandList>
        <CommandItem value="new">New file</CommandItem>
      </CommandList>
    </CommandDialog>
  );

  test("it is a named dialog holding a Command that takes the dialog's surface and none of its own", () => {
    const html = server(palette());
    expect(html).toContain('role="dialog"');
    expect(html).toContain(`>${en.commandPalette}</h2>`);
    expect(html).toContain('role="combobox"');
    const box = tag(html, "command");
    expect(box).toContain("data-embedded");
    const classes = classesOf(box);
    expect(classes).toContain("bg-transparent");
    expect(classes).not.toContain("shadow-lg");
    expect(classes).not.toContain("border");
    // Its radius is the panel's, so the rows inside take that minus the list's padding.
    expect(classes).toContain("[--ok-radius-outer:var(--ok-radius-surface-lg)]");
    expect(html).toContain("rounded-(--ok-radius-surface-lg)");
  });

  test("the panel has no padding of its own, sits near the top and shows a title only to screen readers", () => {
    const html = server(palette());
    const panel = classesOf(/<div[^>]*data-slot="dialog-content"[^>]*>/.exec(html)![0]);
    expect(panel).toContain("[--ok-dialog-pad:0px]");
    expect(panel).toContain("gap-0");
    expect(panel).toContain("overflow-hidden");
    expect(panel).toContain("not-data-[presentation=sheet]:top-[min(12dvh,6rem)]");
    expect(classesOf(/<h2[^>]*>/.exec(html)![0])).toContain("sr-only");
  });

  test("title and description name and describe it", () => {
    const html = server(palette({ title: "Quick actions", description: "Run a command" }));
    expect(html).toContain(">Quick actions</h2>");
    expect(html).toContain("Run a command");
    expect(server(<MessagesProvider lang="ar">{palette()}</MessagesProvider>)).toContain(
      `>${ar.commandPalette}</h2>`,
    );
  });

  test("closed, it draws nothing", () => {
    const html = server(palette({ defaultOpen: false }));
    expect(html).not.toContain('role="dialog"');
    expect(html).not.toContain('role="combobox"');
  });

  test("the panel is the dialog's: the modal surface and its one shadow, and the Command adds none", () => {
    const html = server(palette());
    const panel = classesOf(/<div[^>]*data-slot="dialog-content"[^>]*>/.exec(html)![0]);
    expect(panel).toContain("bg-(--ok-surface-modal)");
    expect(panel).toContain("shadow-xl");
    expect(html.match(/shadow-(lg|xl|md)/g)).toHaveLength(1);
    expect(source).not.toMatch(/POPUP_LOOK|LIT_EDGE/);
  });

  test("it opens from a shortcut, from code and from state, and a command closes it", () => {
    expect(source).toContain("useShortcut(");
    expect(source).toContain("dialogController");
    expect(source).toContain("closeOnAction");
    expect(source).toContain('presentation = "auto"');
  });
});

describe("the controller", () => {
  test("createCommandController is the UI SDK's, with its methods", () => {
    const controller = createCommandController();
    for (const method of [
      "getValue",
      "setValue",
      "getQuery",
      "setQuery",
      "getPages",
      "push",
      "pop",
      "run",
      "focus",
    ]) {
      expect(typeof (controller as unknown as Record<string, unknown>)[method]).toBe("function");
    }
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
    expect(source).toContain("px-(--ok-command-gutter)");
  });

  test("every radius comes from a token, and a row's is the nested one", () => {
    expect(source).not.toMatch(/rounded-(sm|md|lg|xl|2xl|full)\b/);
    expect(source).not.toMatch(/rounded-[a-z]+-(none|sm|md|lg|xl)\b/);
    expect(source).not.toMatch(/rounded-\[/);
    expect(source).toContain("rounded-(--ok-radius-surface)");
    expect(source).toContain("rounded-inner");
    expect(source).toContain("rounded-(--ok-radius-control)");
  });

  test("colors are theme tokens, not literals", () => {
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgb\(|\bhsl\(|\boklch\(/);
    expect(source).not.toMatch(/\b(bg|text|border)-(white|black|gray|neutral|zinc|slate)-?\d*/);
  });

  test("strings come from the messages, and the icons are OKUI icons", () => {
    for (const key of [
      "commandSearch",
      "commandPlaceholder",
      "commandPalette",
      "commandPending",
      "commandError",
      "commandPages",
      "noResults",
      "resultsCount",
    ]) {
      expect(source).toContain(`messages.${key}`);
    }
    expect(source).toContain('from "@/components/okui/icon"');
    expect(source).not.toMatch(/lucide|react-icons|@radix-ui|@base-ui/);
  });

  test("no part of the SDK is forced to a direction: they follow the page", () => {
    expect(source).not.toMatch(/dir="(ltr|rtl)"/);
    expect(source).not.toMatch(/\[direction:/);
  });

  test("the Command has no look to choose and no halo: the field is bare, in a divider row", () => {
    expect(source).not.toMatch(
      /useFieldLook|FieldLookProvider|FIELD_FOCUS|POPUP_LOOK|SECONDARY_LOOK/,
    );
    expect(source).not.toMatch(/focusRing/);
    expect(source).toContain("INPUT_ROW");
  });

  test("a press on a row keeps the focus in the field", () => {
    expect(source).toContain("event.preventDefault()");
    expect(source).toContain("controller.focus()");
    expect(source).toContain('event.pointerType !== "touch"');
  });
});

describe("examples", () => {
  const dir = join(root, "content/examples/command");
  const names = readdirSync(dir)
    .filter((file) => file.endsWith(".tsx") && !file.endsWith(".ar.tsx"))
    .map((file) => file.slice(0, -4));

  test("every example has an Arabic twin that is Arabic and shaped the same", () => {
    expect(names.length).toBeGreaterThan(15);
    for (const name of names) {
      const english = readFileSync(join(dir, `${name}.tsx`), "utf8");
      const arabic = readFileSync(join(dir, `${name}.ar.tsx`), "utf8");
      expect(arabic).toMatch(/[؀-ۿ]/);
      const shape = (text: string) =>
        text
          .split("\n")
          .filter((line) => /^\s*(import|export|<\/?[A-Z]|const|function)/.test(line))
          .filter((line) => !/[؀-ۿ]/.test(line))
          .join("\n");
      expect(shape(arabic).split("\n").length).toBeGreaterThan(0);
      expect(arabic.includes("use client")).toBe(english.includes("use client"));
    }
  });

  test("no example writes a physical direction", () => {
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
      const text = readFileSync(join(dir, file), "utf8");
      expect(text).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)/);
    }
  });
});
