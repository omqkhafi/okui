// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import {
  MentionInput,
  fromMentionValue,
  parseMentions,
  serializeMentions,
  toMentionValue,
  type MentionValue,
} from "../../registry/okui/components/mention-input";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

const source = readFileSync(join(root, "registry/okui/components/mention-input.tsx"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const editorOf = (html: string) => /<div[^>]*role="textbox"[^>]*>/.exec(html)![0];
const classesOf = (html: string) => attr(html, "class")!.replaceAll("&amp;", "&").split(" ");

const people = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park" },
];
const triggers = [
  { char: "@", type: "person", description: "person", items: people },
  {
    char: "#",
    type: "channel",
    tone: "success" as const,
    items: [{ value: "c1", label: "launch" }],
  },
];
const charOf = (type: string) => (type === "channel" ? "#" : "@");

const value: MentionValue = {
  text: "Thanks @Maya Chen and #launch!",
  mentions: [
    { type: "person", id: "maya", label: "Maya Chen", start: 7, end: 17 },
    { type: "channel", id: "c1", label: "launch", start: 22, end: 29 },
  ],
};

describe("the value", () => {
  test("a value becomes segments and comes back with the same text and offsets", () => {
    const segments = fromMentionValue(value);
    expect(segments.map((part) => (typeof part === "string" ? part : part.label))).toEqual([
      "Thanks ",
      "Maya Chen",
      " and ",
      "launch",
      "!",
    ]);
    expect(toMentionValue(segments, charOf)).toEqual(value);
  });

  test("the offsets count what the field shows, trigger included, in Arabic too", () => {
    const text = "شكرًا @أحمد الغامدي";
    const start = text.indexOf("@");
    const arabic: MentionValue = {
      text,
      mentions: [{ type: "person", id: "a", label: "أحمد الغامدي", start, end: text.length }],
    };
    expect(toMentionValue(fromMentionValue(arabic), charOf)).toEqual(arabic);
  });

  test("a mention outside the text, empty, or inside another one stays as plain text", () => {
    const messy: MentionValue = {
      text: "Hi @Maya Chen",
      mentions: [
        { type: "person", id: "x", label: "X", start: 50, end: 60 },
        { type: "person", id: "y", label: "Y", start: 5, end: 5 },
        { type: "person", id: "maya", label: "Maya Chen", start: 3, end: 13 },
        { type: "person", id: "z", label: "Z", start: 5, end: 9 },
      ],
    };
    const segments = fromMentionValue(messy);
    expect(segments).toHaveLength(2);
    expect(toMentionValue(segments, charOf).mentions).toHaveLength(1);
  });

  test("no value is no segments", () => {
    expect(fromMentionValue(undefined)).toEqual([]);
    expect(toMentionValue([])).toEqual({ text: "", mentions: [] });
  });

  test("serializeMentions writes label and id, and parseMentions reads them back", () => {
    const text = serializeMentions(value);
    expect(text).toBe("Thanks [@Maya Chen](person:maya) and [@launch](channel:c1)!");
    expect(parseMentions(text, charOf)).toEqual(value);
  });

  test("text that only looks like a mention stays text, and brackets in a label are escaped", () => {
    const odd: MentionValue = {
      text: "[@x] then @A]B",
      mentions: [{ type: "person", id: "a(1)", label: "A]B", start: 10, end: 14 }],
    };
    const back = parseMentions(serializeMentions(odd), charOf);
    expect(back.text).toBe(odd.text);
    expect(back.mentions[0]).toMatchObject({ id: "a(1)", label: "A]B" });
  });

  test("a format of your own replaces the written form of each mention", () => {
    expect(serializeMentions(value, { format: (m) => `<${charOf(m.type)}${m.id}>` })).toBe(
      "Thanks <@maya> and <#c1>!",
    );
  });
});

describe("MentionInput on the server (the real UI SDK)", () => {
  const field = (props: object = {}) => (
    <MentionInput aria-label="Comment" triggers={triggers} {...props} />
  );

  test("it is a named text box that follows what is typed, with the field's classes", () => {
    const editor = editorOf(server(field()));
    expect(attr(editor, "aria-label")).toBe("Comment");
    expect(attr(editor, "dir")).toBe("auto");
    expect(attr(editor, "data-variant")).toBe("soft");
    expect(attr(editor, "aria-multiline")).toBe("true");
    expect(editor).toContain('contentEditable="true"');
    expect(classesOf(editor)).toContain("rounded-(--ok-radius-control)");
    expect(classesOf(editor)).toContain("w-80");
    expect(classesOf(editor)).toContain("whitespace-pre-wrap");
  });

  test("fullWidth fills the container, and one line is the height of an Input", () => {
    const wide = classesOf(editorOf(server(field({ fullWidth: true }))));
    expect(wide).toContain("w-full");
    expect(wide).not.toContain("w-80");
    const line = editorOf(server(field({ multiline: false })));
    expect(classesOf(line)).toContain("h-(--ok-control-md)");
    expect(classesOf(line)).toContain("whitespace-nowrap");
  });

  test("a size changes the height and the text from the control bundle, with one radius", () => {
    const classes = (size: string, multiline = true) =>
      classesOf(editorOf(server(field({ size, multiline }))));
    // One line is the height token of the size, with a line as high as the box so the text is centered.
    expect(classes("xs", false)).toContain("h-(--ok-control-xs)");
    expect(classes("xs", false)).toContain("leading-(--ok-control-xs)");
    expect(classes("2xl", false)).toContain("h-(--ok-control-2xl)");
    expect(classes("xs", false)).toContain("text-(length:--ok-control-xs-text)");
    expect(classes("2xl", false)).toContain("text-(length:--ok-control-2xl-text)");
    // Several lines grow from the textarea minimum.
    expect(classes("xs")).toContain("min-h-[calc(var(--ok-textarea-min)*0.75)]");
    expect(classes("2xl")).toContain("min-h-[calc(var(--ok-textarea-min)*1.75)]");
    // Every size has the one radius, and a soft field has the size's side padding.
    for (const size of ["xs", "default", "2xl"]) {
      expect(classes(size)).toContain("rounded-(--ok-radius-control)");
    }
    expect(classes("lg")).toContain("px-(--ok-control-lg-px)");
    // The mention is sized from the same family, one step under the text.
    expect(classes("lg")).toContain(
      "[--ok-mention-input-chip:calc(var(--ok-chip-lg-text)*var(--ok-chip-lg-leading))]",
    );
  });

  test("a mention is built from the tone recipe and the chip family, with no mixed color", () => {
    const own = source;
    expect(own).toContain("CHIP_BOX");
    expect(own).toContain("CHIP_REMOVE_BOX");
    expect(own).toContain("RECIPE.info.soft");
    expect(own).not.toMatch(
      /color-mix|CONTROL_SURFACE|fieldLook|useFieldLook|listVariant|--ok-chip-tone/,
    );
    // The token draws on the client, so the recipe is read from the source: a soft fill and the tone as ink.
    expect(readFileSync(join(root, "registry/okui/lib/control.ts"), "utf8")).toContain(
      "rounded-inner",
    );
    expect(readFileSync(join(root, "registry/okui/lib/tone.ts"), "utf8")).toContain(
      "soft: `${SOFT} text-info`",
    );
  });

  test("minRows and maxRows set the height in lines, and only for several lines", () => {
    const html = server(field({ minRows: 3, maxRows: 6 }));
    expect(attr(editorOf(html), "style")).toContain("calc(3lh + 0.75rem)");
    expect(attr(editorOf(html), "style")).toContain("calc(6lh + 0.75rem)");
    expect(
      attr(editorOf(server(field({ multiline: false, minRows: 3 }))), "style"),
    ).toBeUndefined();
  });

  test("the starting value is in the text, with each mention as one piece of its type", () => {
    const html = server(field({ defaultValue: value }));
    expect(html).toContain("Thanks ");
    expect(html).toContain('data-token-type="person"');
    expect(html).toContain('data-token-type="channel"');
  });

  test("with a name the field submits the text with the ids, and a codec changes it", () => {
    const html = server(field({ name: "comment", defaultValue: value }));
    expect(html).toContain('name="comment"');
    expect(html).toContain("Thanks [@Maya Chen](person:maya) and [@launch](channel:c1)!");
    const custom = server(
      field({
        name: "comment",
        defaultValue: value,
        codec: {
          format: (token: { value: string }) => `<${token.value}>`,
          parse: (text: string) => [text],
        },
      }),
    );
    expect(custom).toContain("Thanks &lt;maya&gt; and &lt;c1&gt;!");
  });

  test("a field with no name submits nothing", () => {
    expect(server(field({ defaultValue: value }))).not.toContain("<textarea");
  });

  test("a disabled and a read-only field say so", () => {
    expect(editorOf(server(field({ disabled: true })))).toContain("data-disabled");
    expect(editorOf(server(field({ readOnly: true })))).toContain("data-readonly");
  });

  test("an invalid field has aria-invalid, and the placeholder is aria-placeholder", () => {
    const editor = editorOf(server(field({ "aria-invalid": "true", placeholder: "Write" })));
    expect(attr(editor, "aria-invalid")).toBe("true");
    expect(attr(editor, "aria-placeholder")).toBe("Write");
  });

  test("it renders in Arabic with Arabic names", () => {
    const html = server(
      <MessagesProvider lang="ar">
        <MentionInput
          aria-label="تعليق"
          triggers={[{ char: "@", type: "person", items: [{ value: "a", label: "أحمد" }] }]}
          defaultValue={{
            text: "شكرًا @أحمد",
            mentions: [{ type: "person", id: "a", label: "أحمد", start: 6, end: 11 }],
          }}
        />
      </MessagesProvider>,
    );
    expect(html).toContain("أحمد");
    // A token says its kind in a hidden label that the editor adds once it binds, so the server's
    // HTML does not hold it: the fallback word is read from the messages.
    expect(source).toContain("description ?? messages.mentionKind");
  });
});

describe("the messages", () => {
  test("every message the field speaks is in English and in Arabic", () => {
    for (const key of [
      "mentionLimit",
      "mentionDuplicate",
      "mentionKind",
      "mentionAdded",
      "mentionFull",
    ] as const) {
      expect(en[key].length).toBeGreaterThan(0);
      expect(ar[key].length).toBeGreaterThan(0);
      expect(ar[key]).not.toBe(en[key]);
    }
    expect(en.mentionLimit).toContain("{n}");
    expect(ar.mentionLimit).toContain("{n}");
    expect(en.mentionDuplicate).toContain("{name}");
    expect(ar.mentionDuplicate).toContain("{name}");
    expect(/\p{Script=Arabic}/u.test(ar.mentionKind)).toBe(true);
  });
});

describe("the source", () => {
  test("it starts with the license line and takes its words from the messages", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(source).toContain("messages.mentionLimit");
    expect(source).toContain("messages.mentionDuplicate");
  });

  test("it reuses the Trigger Menu for the list and builds on the UI SDK Token Input", () => {
    expect(source).toContain('from "@/components/okui/trigger-menu"');
    expect(source).toContain('from "@ui-sdk/react/token-input"');
    expect(source).toContain("TriggerMenuContent");
  });

  test("every radius is a token, and no class is built from pieces", () => {
    expect(source).not.toMatch(/rounded-(sm|md|lg|xl|2xl|full)\b/);
    expect(source).not.toMatch(/className=\{`/);
  });
});
