// SPDX-License-Identifier: Apache-2.0
//
// The part of the Rich Text Editor that needs no browser and no editor library: which formats and
// tools exist, how a document is cleaned, and how it becomes Markdown, plain text and back. The
// editor itself (`rich-text-engine.ts`) is loaded on demand; everything here is small enough to
// ship with the component and to run on the server.

import { completeUrl, defaultProtocol, hasProtocol, urlProblem } from "@/lib/okui/url";

// ---------------------------------------------------------------------------------------------
// Formats and tools.
// ---------------------------------------------------------------------------------------------

/** What a document may contain. A feature that is left out is gone from the schema: it cannot be
 * typed, pasted, loaded or run from a shortcut. */
export type RichTextFeature =
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "code"
  | "subscript"
  | "superscript"
  | "link"
  | "heading"
  | "bulletList"
  | "orderedList"
  | "taskList"
  | "blockquote"
  | "codeBlock"
  | "horizontalRule"
  | "align"
  | "direction"
  | "image"
  | "table"
  | "history";

export const ALL_FEATURES: readonly RichTextFeature[] = [
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "subscript",
  "superscript",
  "link",
  "heading",
  "bulletList",
  "orderedList",
  "taskList",
  "blockquote",
  "codeBlock",
  "horizontalRule",
  "align",
  "direction",
  "image",
  "table",
  "history",
];

/** Everything but images and tables, which need an upload and more room, so they are asked for. */
export const DEFAULT_FEATURES: readonly RichTextFeature[] = ALL_FEATURES.filter(
  (feature) => feature !== "image" && feature !== "table",
);

/** One control of the toolbar. */
export type RichTextTool =
  | "undo"
  | "redo"
  | "block"
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "code"
  | "subscript"
  | "superscript"
  | "link"
  | "bulletList"
  | "orderedList"
  | "taskList"
  | "outdent"
  | "indent"
  | "blockquote"
  | "codeBlock"
  | "horizontalRule"
  | "align"
  | "direction"
  | "image"
  | "table"
  | "clear";

/** A tool, or `"|"` for a separator. */
export type RichTextToolbarItem = RichTextTool | "|";

export const DEFAULT_TOOLBAR: readonly RichTextToolbarItem[] = [
  "undo",
  "redo",
  "|",
  "block",
  "|",
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "subscript",
  "superscript",
  "|",
  "link",
  "|",
  "bulletList",
  "orderedList",
  "taskList",
  "outdent",
  "indent",
  "|",
  "blockquote",
  "codeBlock",
  "horizontalRule",
  "|",
  "align",
  "direction",
  "|",
  "image",
  "table",
  "|",
  "clear",
];

const LISTS: readonly RichTextFeature[] = ["bulletList", "orderedList", "taskList"];
const MARKS: readonly RichTextFeature[] = [
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "subscript",
  "superscript",
  "link",
];

// The features a tool needs: it shows when one of them is on.
const TOOL_NEEDS: Record<RichTextTool, readonly RichTextFeature[]> = {
  undo: ["history"],
  redo: ["history"],
  block: ["heading"],
  bold: ["bold"],
  italic: ["italic"],
  underline: ["underline"],
  strike: ["strike"],
  code: ["code"],
  subscript: ["subscript"],
  superscript: ["superscript"],
  link: ["link"],
  bulletList: ["bulletList"],
  orderedList: ["orderedList"],
  taskList: ["taskList"],
  outdent: LISTS,
  indent: LISTS,
  blockquote: ["blockquote"],
  codeBlock: ["codeBlock"],
  horizontalRule: ["horizontalRule"],
  align: ["align"],
  direction: ["direction"],
  image: ["image"],
  table: ["table"],
  clear: MARKS,
};

/** Whether a tool has what it needs among the features that are on. */
export function toolEnabled(tool: RichTextTool, features: readonly RichTextFeature[]): boolean {
  return TOOL_NEEDS[tool].some((feature) => features.includes(feature));
}

/**
 * The toolbar to draw: the items asked for, or the default, without the tools whose features are
 * off, and without a separator at either end or two in a row.
 */
export function resolveToolbar(
  toolbar: readonly RichTextToolbarItem[] | undefined,
  features: readonly RichTextFeature[],
): RichTextToolbarItem[] {
  const out: RichTextToolbarItem[] = [];
  for (const item of toolbar ?? DEFAULT_TOOLBAR) {
    if (item === "|") {
      if (out.length > 0 && out[out.length - 1] !== "|") out.push(item);
    } else if (toolEnabled(item, features) && !out.includes(item)) out.push(item);
  }
  while (out[out.length - 1] === "|") out.pop();
  return out;
}

/** The tools of the toolbar that floats over a selection when `floatingToolbar` is on. */
export const DEFAULT_FLOATING_TOOLBAR: readonly RichTextToolbarItem[] = [
  "block",
  "|",
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "|",
  "link",
  "blockquote",
];

/** A block the menu that opens on `/` can make. */
export type SlashBlock =
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bulletList"
  | "orderedList"
  | "taskList"
  | "blockquote"
  | "codeBlock"
  | "horizontalRule"
  | "table";

/** What to type for each block instead of opening the menu: the Markdown shortcut. */
export const SLASH_MARKS: Record<SlashBlock, string> = {
  paragraph: "",
  heading1: "#",
  heading2: "##",
  heading3: "###",
  bulletList: "-",
  orderedList: "1.",
  taskList: "[ ]",
  blockquote: ">",
  codeBlock: "```",
  horizontalRule: "---",
  table: "",
};

/** The blocks the menu lists for these features, in the order it lists them. */
export function slashBlocks(features: readonly RichTextFeature[]): SlashBlock[] {
  const on = (feature: RichTextFeature) => features.includes(feature);
  const out: SlashBlock[] = ["paragraph"];
  if (on("heading")) out.push("heading1", "heading2", "heading3");
  if (on("bulletList")) out.push("bulletList");
  if (on("orderedList")) out.push("orderedList");
  if (on("taskList")) out.push("taskList");
  if (on("blockquote")) out.push("blockquote");
  if (on("codeBlock")) out.push("codeBlock");
  if (on("horizontalRule")) out.push("horizontalRule");
  if (on("table")) out.push("table");
  return out;
}

/** The keys of each tool, in UI SDK's notation: `mod` is Command on Apple platforms. */
export const TOOL_KEYS: Partial<Record<RichTextTool, string>> = {
  undo: "mod+z",
  redo: "mod+shift+z mod+y",
  bold: "mod+b",
  italic: "mod+i",
  underline: "mod+u",
  strike: "mod+shift+x",
  code: "mod+e",
  subscript: "mod+,",
  superscript: "mod+.",
  link: "mod+k",
  bulletList: "mod+shift+8",
  orderedList: "mod+shift+7",
  taskList: "mod+shift+9",
  blockquote: "mod+shift+b",
  codeBlock: "mod+alt+c",
  direction: "mod+alt+d",
};

/** The keys that move focus from the text into the toolbar. */
export const TOOLBAR_KEYS = "alt+f10";

export const BLOCK_STYLES = ["paragraph", "heading1", "heading2", "heading3", "heading4"] as const;
export type RichTextBlockStyle = (typeof BLOCK_STYLES)[number];

/** Alignment is logical: `start` and `end` follow the direction of the paragraph. */
export const ALIGNMENTS = ["start", "center", "end", "justify"] as const;
export type RichTextAlign = (typeof ALIGNMENTS)[number];

export const DIRECTIONS = ["ltr", "rtl", "auto"] as const;
export type RichTextDirection = (typeof DIRECTIONS)[number];

/** The `rel` every link in the document carries. */
export const LINK_REL = "noopener noreferrer nofollow";

/** The protocols a link may have, unless the editor is told others. */
export const LINK_PROTOCOLS: readonly string[] = ["https", "http", "mailto", "tel"];

// ---------------------------------------------------------------------------------------------
// The document.
// ---------------------------------------------------------------------------------------------

/** A node of the document, in the shape the editor library uses for JSON. */
export type RichTextJSON = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichTextJSON[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
};

/** What the editor reports after each change. */
export type RichTextValue = {
  /** Clean HTML: only the tags and attributes of the document, links with a safe `rel`. */
  html: string;
  /** The document as JSON. */
  json: RichTextJSON;
  /** The document as Markdown. Direction, alignment and underline do not survive it. */
  markdown: string;
  /** The text, one block per line. */
  text: string;
  /** Whether there is nothing in it: no text, and no image, divider or table. */
  empty: boolean;
  words: number;
  characters: number;
};

/** The formats a value can be read or written as. */
export type RichTextFormat = "html" | "json" | "markdown";

export const EMPTY_DOC: RichTextJSON = { type: "doc", content: [{ type: "paragraph" }] };

/** The first strong letter of a text decides its direction: `null` when it has none. */
export function firstStrongDirection(text: string): "ltr" | "rtl" | null {
  for (const char of text) {
    if (/[֐-ࣿיִ-﷿ﹰ-ﻼ\u{10800}-\u{10FFF}\u{1E800}-\u{1EFFF}]/u.test(char)) return "rtl";
    if (/\p{L}/u.test(char)) return "ltr";
  }
  return null;
}

const WORD = /[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}'’_-]*/gu;

/** The words of a text. Arabic, Latin and numbers count the same way. */
export function countWords(text: string): number {
  return text.match(WORD)?.length ?? 0;
}

// ---------------------------------------------------------------------------------------------
// Links.
// ---------------------------------------------------------------------------------------------

export type HrefResult = { href: string } | { problem: "empty" | "invalid" | "protocol" };

const EMAIL = /^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/;

/**
 * Turns what a person typed into a link the editor accepts. A bare host gets `https://`, an email
 * address becomes `mailto:`, a path or a `#anchor` stays as it is, and anything else must have an
 * allowed protocol: `javascript:` and `data:` never do.
 */
export function resolveHref(
  input: string,
  protocols: readonly string[] = LINK_PROTOCOLS,
): HrefResult {
  const text = input.trim();
  if (text === "") return { problem: "empty" };
  if (text.startsWith("//") || (/[\s<>"]/.test(text) && !hasProtocol(text)))
    return { problem: "invalid" };
  if (text.startsWith("#") && text.length > 1) return { href: text };
  if (text.startsWith("/") && !text.startsWith("//")) return { href: text };
  if (EMAIL.test(text) && protocols.includes("mailto")) return { href: `mailto:${text}` };
  const done = completeUrl(text, { protocol: defaultProtocol(protocols) });
  const problem = urlProblem(done, protocols);
  return problem ? { problem } : { href: done };
}

/** The same check for a link that is already in a document: the href, or `null`. */
export function safeHref(
  href: unknown,
  protocols: readonly string[] = LINK_PROTOCOLS,
): string | null {
  if (typeof href !== "string") return null;
  const result = resolveHref(href, protocols);
  return "href" in result ? result.href : null;
}

/** A picture's address: `https`, `http` or a path, never `data:` or a script. */
export function safeSrc(src: unknown): string | null {
  if (typeof src !== "string") return null;
  const text = src.trim();
  if (text === "" || /[\s<>"]/.test(text)) return null;
  if (text.startsWith("/") && !text.startsWith("//")) return text;
  return /^https?:\/\/[^/]/i.test(text) ? text : null;
}

// ---------------------------------------------------------------------------------------------
// Cleaning a document.
// ---------------------------------------------------------------------------------------------

export type NormalizeOptions = {
  features?: readonly RichTextFeature[];
  protocols?: readonly string[];
};

type Mark = NonNullable<RichTextJSON["marks"]>[number];

const MARK_FEATURE: Record<string, RichTextFeature> = {
  bold: "bold",
  italic: "italic",
  underline: "underline",
  strike: "strike",
  code: "code",
  subscript: "subscript",
  superscript: "superscript",
  link: "link",
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const clampInt = (value: unknown, min: number, max: number, fallback: number) => {
  const number = typeof value === "number" ? value : Number.parseInt(String(value), 10);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, Math.trunc(number))) : fallback;
};

/**
 * Cleans a document of any origin so the editor can load it: only the nodes, marks and attributes
 * of the features that are on survive, links and pictures pass the address check, and what the
 * schema forbids is unwrapped, not thrown. It never fails and never returns an empty document.
 */
export function normalizeDoc(input: unknown, options: NormalizeOptions = {}): RichTextJSON {
  const features = options.features ?? DEFAULT_FEATURES;
  const protocols = options.protocols ?? LINK_PROTOCOLS;
  const on = (feature: RichTextFeature) => features.includes(feature);

  const blockAttrs = (node: Record<string, unknown>): Record<string, unknown> => {
    const attrs = isObject(node.attrs) ? node.attrs : {};
    const out: Record<string, unknown> = {};
    if (on("direction") && DIRECTIONS.includes(attrs.dir as RichTextDirection)) out.dir = attrs.dir;
    if (on("align") && ALIGNMENTS.includes(attrs.align as RichTextAlign) && attrs.align !== "start")
      out.align = attrs.align;
    return out;
  };

  const cleanMarks = (marks: unknown): Mark[] => {
    if (!Array.isArray(marks)) return [];
    const out: Mark[] = [];
    for (const raw of marks) {
      if (!isObject(raw) || typeof raw.type !== "string") continue;
      const feature = MARK_FEATURE[raw.type];
      if (!feature || !on(feature) || out.some((mark) => mark.type === raw.type)) continue;
      if (raw.type === "link") {
        const attrs = isObject(raw.attrs) ? raw.attrs : {};
        const href = safeHref(attrs.href, protocols);
        if (href) out.push({ type: "link", attrs: { href } });
      } else out.push({ type: raw.type });
    }
    // Code is the only mark on a piece of code.
    return out.some((mark) => mark.type === "code") ? [{ type: "code" }] : out;
  };

  // The text of a node that is not allowed where it is, so nothing typed is lost.
  const inline = (nodes: unknown, hardBreaks = true): RichTextJSON[] => {
    const out: RichTextJSON[] = [];
    if (!Array.isArray(nodes)) return out;
    for (const raw of nodes) {
      if (!isObject(raw)) continue;
      if (raw.type === "text" && typeof raw.text === "string" && raw.text !== "") {
        const marks = cleanMarks(raw.marks);
        out.push(
          marks.length ? { type: "text", text: raw.text, marks } : { type: "text", text: raw.text },
        );
      } else if (raw.type === "hardBreak") {
        if (hardBreaks) out.push({ type: "hardBreak" });
      } else if (Array.isArray(raw.content)) out.push(...inline(raw.content, hardBreaks));
    }
    return out;
  };

  const plain = (nodes: unknown): string =>
    inline(nodes, false)
      .map((node) => node.text ?? "")
      .join("");

  const withParagraphFirst = (content: RichTextJSON[]): RichTextJSON[] =>
    content[0]?.type === "paragraph" ? content : [{ type: "paragraph" }, ...content];

  const children = (nodes: unknown): RichTextJSON[] =>
    Array.isArray(nodes) ? nodes.flatMap((node) => block(node)) : [];

  const items = (nodes: unknown, type: "listItem" | "taskItem"): RichTextJSON[] => {
    const out: RichTextJSON[] = [];
    if (!Array.isArray(nodes)) return out;
    for (const raw of nodes) {
      if (!isObject(raw)) continue;
      const content = withParagraphFirst(children(raw.content));
      const item: RichTextJSON = { type, content };
      if (type === "taskItem") {
        const attrs = isObject(raw.attrs) ? raw.attrs : {};
        item.attrs = { checked: attrs.checked === true };
      }
      out.push(item);
    }
    return out;
  };

  const cell = (raw: unknown): RichTextJSON | null => {
    if (!isObject(raw)) return null;
    const attrs = isObject(raw.attrs) ? raw.attrs : {};
    const content = children(raw.content);
    return {
      type: raw.type === "tableHeader" ? "tableHeader" : "tableCell",
      attrs: {
        colspan: clampInt(attrs.colspan, 1, 20, 1),
        rowspan: clampInt(attrs.rowspan, 1, 20, 1),
      },
      content: content.length ? content : [{ type: "paragraph" }],
    };
  };

  const block = (raw: unknown): RichTextJSON[] => {
    if (!isObject(raw) || typeof raw.type !== "string") return [];
    const attrs = isObject(raw.attrs) ? raw.attrs : {};
    const shared = blockAttrs(raw);
    const withShared = (node: RichTextJSON): RichTextJSON =>
      Object.keys(shared).length ? { ...node, attrs: { ...node.attrs, ...shared } } : node;
    switch (raw.type) {
      case "paragraph": {
        const content = inline(raw.content);
        return [
          withShared(content.length ? { type: "paragraph", content } : { type: "paragraph" }),
        ];
      }
      case "heading": {
        if (!on("heading")) return block({ ...raw, type: "paragraph" });
        const content = inline(raw.content);
        const level = clampInt(attrs.level, 1, 4, 1);
        return [
          withShared({ type: "heading", attrs: { level }, ...(content.length ? { content } : {}) }),
        ];
      }
      case "blockquote": {
        const content = children(raw.content);
        if (!on("blockquote") || content.length === 0) return content;
        return [withShared({ type: "blockquote", content })];
      }
      case "bulletList":
      case "orderedList":
      case "taskList": {
        const feature = raw.type;
        const kind = feature === "taskList" ? "taskItem" : "listItem";
        const rows = items(raw.content, kind);
        if (!on(feature)) return rows.flatMap((row) => row.content ?? []);
        if (rows.length === 0) return [];
        const list: RichTextJSON = { type: feature, content: rows };
        if (feature === "orderedList") list.attrs = { start: clampInt(attrs.start, 1, 999999, 1) };
        return [withShared(list)];
      }
      case "listItem":
      case "taskItem":
        return children(raw.content);
      case "codeBlock": {
        const text = plain(raw.content);
        if (!on("codeBlock"))
          return text ? [{ type: "paragraph", content: [{ type: "text", text }] }] : [];
        const language =
          typeof attrs.language === "string" && /^[\w+#.-]{1,30}$/.test(attrs.language)
            ? attrs.language
            : null;
        return [
          {
            type: "codeBlock",
            ...(language ? { attrs: { language } } : {}),
            ...(text ? { content: [{ type: "text", text }] } : {}),
          },
        ];
      }
      case "horizontalRule":
        return on("horizontalRule") ? [{ type: "horizontalRule" }] : [];
      case "image": {
        const src = safeSrc(attrs.src);
        if (!on("image") || !src) return [];
        const image: RichTextJSON = { type: "image", attrs: { src } };
        if (typeof attrs.alt === "string") image.attrs!.alt = attrs.alt.slice(0, 500);
        if (typeof attrs.title === "string") image.attrs!.title = attrs.title.slice(0, 500);
        return [image];
      }
      case "table": {
        const rows = (Array.isArray(raw.content) ? raw.content : [])
          .map((row): RichTextJSON | null => {
            if (!isObject(row)) return null;
            const cells = (Array.isArray(row.content) ? row.content : [])
              .map(cell)
              .filter((one): one is RichTextJSON => one !== null);
            return cells.length ? { type: "tableRow", content: cells } : null;
          })
          .filter((row): row is RichTextJSON => row !== null);
        if (rows.length === 0) return [];
        if (!on("table")) {
          return rows.flatMap((row) => (row.content ?? []).flatMap((one) => one.content ?? []));
        }
        return [{ type: "table", content: rows }];
      }
      default:
        // A node we do not know: its text, if it has any, as a paragraph.
        if (Array.isArray(raw.content)) {
          const nested = children(raw.content);
          if (nested.length) return nested;
          const content = inline(raw.content);
          return content.length ? [{ type: "paragraph", content }] : [];
        }
        return [];
    }
  };

  const root = isObject(input) && input.type === "doc" ? input.content : input;
  const content = children(Array.isArray(root) ? root : [root]);
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

// ---------------------------------------------------------------------------------------------
// Plain text.
// ---------------------------------------------------------------------------------------------

function textOf(node: RichTextJSON): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  return (node.content ?? []).map(textOf).join("");
}

/** The text of a document, one block per line. */
export function jsonToText(doc: RichTextJSON): string {
  const lines: string[] = [];
  const walk = (node: RichTextJSON) => {
    if (node.type === "paragraph" || node.type === "heading" || node.type === "codeBlock") {
      lines.push(textOf(node));
    } else if (node.type === "tableRow") {
      lines.push((node.content ?? []).map(textOf).join("\t"));
    } else if (node.type === "image") {
      const alt = node.attrs?.alt;
      if (typeof alt === "string" && alt) lines.push(alt);
    } else (node.content ?? []).forEach(walk);
  };
  walk(doc);
  return lines.join("\n");
}

const ATOMS = new Set(["image", "horizontalRule", "table"]);

/** Whether a document holds nothing: no text, no picture, no divider, no table. */
export function isEmptyDoc(doc: RichTextJSON): boolean {
  const hasAtom = (node: RichTextJSON): boolean =>
    ATOMS.has(node.type) || (node.content ?? []).some(hasAtom);
  return !hasAtom(doc) && jsonToText(doc).trim() === "";
}

// ---------------------------------------------------------------------------------------------
// Markdown out.
// ---------------------------------------------------------------------------------------------

const escapeText = (text: string) => text.replace(/([\\`*_[\]<>~|])/g, "\\$1");

function inlineMarkdown(nodes: RichTextJSON[] = []): string {
  return nodes
    .map((node) => {
      if (node.type === "hardBreak") return "  \n";
      let text = node.text ?? "";
      const marks = node.marks ?? [];
      const has = (type: string) => marks.some((mark) => mark.type === type);
      if (has("code")) {
        const fence = text.includes("`") ? "``" : "`";
        return `${fence}${text}${fence}`;
      }
      text = escapeText(text);
      // The marks wrap the text without its edge spaces, or Markdown would not read them.
      const lead = /^\s*/.exec(text)![0];
      const trail = /\s*$/.exec(text.slice(lead.length))![0];
      let core = text.slice(lead.length, text.length - trail.length);
      if (core === "") return text;
      if (has("bold")) core = `**${core}**`;
      if (has("italic")) core = `_${core}_`;
      if (has("strike")) core = `~~${core}~~`;
      if (has("underline")) core = `<u>${core}</u>`;
      if (has("subscript")) core = `<sub>${core}</sub>`;
      if (has("superscript")) core = `<sup>${core}</sup>`;
      const link = marks.find((mark) => mark.type === "link");
      if (link)
        core = `[${core}](${String(link.attrs?.href ?? "").replace(/[()\s]/g, encodeURIComponent)})`;
      return `${lead}${core}${trail}`;
    })
    .join("");
}

const indent = (text: string, by: string, first = by) =>
  text
    .split("\n")
    .map((line, index) => (line === "" ? "" : `${index === 0 ? first : by}${line}`))
    .join("\n");

function blockMarkdown(node: RichTextJSON): string {
  const content = node.content ?? [];
  switch (node.type) {
    case "paragraph": {
      const text = inlineMarkdown(content);
      // A paragraph that starts like a block would turn into one when read back.
      return text
        .replace(/^(\s{0,3})(\d+)([.)]\s)/, "$1$2\\$3")
        .replace(/^(\s{0,3})(#{1,6}\s|[-+]\s|>|-{3,}$)/, "$1\\$2");
    }
    case "heading":
      return `${"#".repeat(Number(node.attrs?.level) || 1)} ${inlineMarkdown(content)}`;
    case "blockquote":
      return content
        .map(blockMarkdown)
        .join("\n\n")
        .split("\n")
        .map((line) => (line === "" ? ">" : `> ${line}`))
        .join("\n");
    case "bulletList":
    case "orderedList":
    case "taskList": {
      const start = Number(node.attrs?.start) || 1;
      return content
        .map((item, index) => {
          const marker =
            node.type === "bulletList"
              ? "- "
              : node.type === "orderedList"
                ? `${start + index}. `
                : `- [${item.attrs?.checked ? "x" : " "}] `;
          const body = (item.content ?? []).map(blockMarkdown).join("\n");
          return indent(body, " ".repeat(marker.length), marker);
        })
        .join("\n");
    }
    case "codeBlock": {
      const language = typeof node.attrs?.language === "string" ? node.attrs.language : "";
      const text = textOf(node);
      const fence = text.includes("```") ? "~~~~" : "```";
      return `${fence}${language}\n${text}\n${fence}`;
    }
    case "horizontalRule":
      return "---";
    case "image": {
      const alt = escapeText(String(node.attrs?.alt ?? ""));
      return `![${alt}](${String(node.attrs?.src ?? "")})`;
    }
    case "table": {
      const rows = content.map((row) =>
        (row.content ?? []).map((cellNode) =>
          (cellNode.content ?? [])
            .map((one) => inlineMarkdown(one.content))
            .join(" ")
            .replace(/\|/g, "\\|"),
        ),
      );
      if (rows.length === 0) return "";
      const width = Math.max(...rows.map((row) => row.length));
      const line = (row: string[]) =>
        `| ${Array.from({ length: width }, (_, i) => row[i] ?? "").join(" | ")} |`;
      return [line(rows[0]!), line(Array(width).fill("---")), ...rows.slice(1).map(line)].join(
        "\n",
      );
    }
    default:
      return content.map(blockMarkdown).join("\n\n");
  }
}

/** The document as Markdown: GFM tables and task lists, `<u>`, `<sub>` and `<sup>` for the rest. */
export function jsonToMarkdown(doc: RichTextJSON): string {
  return (doc.content ?? [])
    .map(blockMarkdown)
    .filter((text, index, all) => text !== "" || all.length === 1)
    .join("\n\n")
    .trim();
}

// ---------------------------------------------------------------------------------------------
// Markdown in.
// ---------------------------------------------------------------------------------------------

const text = (value: string, marks: Mark[]): RichTextJSON =>
  marks.length ? { type: "text", text: value, marks } : { type: "text", text: value };

function parseInline(source: string, marks: Mark[] = []): RichTextJSON[] {
  const out: RichTextJSON[] = [];
  let buffer = "";
  const flush = () => {
    if (buffer) out.push(text(buffer, marks));
    buffer = "";
  };
  const wrap = (inner: string, mark: Mark) => {
    flush();
    out.push(...parseInline(inner, [...marks, mark]));
  };
  let i = 0;
  while (i < source.length) {
    const rest = source.slice(i);
    let match: RegExpExecArray | null;
    if (rest[0] === "\\" && rest.length > 1 && /[\\`*_{}[\]()#+\-.!|<>~]/.test(rest[1]!)) {
      buffer += rest[1];
      i += 2;
    } else if ((match = /^( {2,}|\\)\n/.exec(rest))) {
      flush();
      out.push({ type: "hardBreak" });
      i += match[0].length;
    } else if (rest[0] === "\n") {
      buffer += " ";
      i += 1;
    } else if ((match = /^(`+)([\s\S]*?[^`])\1(?!`)/.exec(rest))) {
      flush();
      out.push(text(match[2]!.replace(/^ (.*) $/, "$1"), [{ type: "code" }]));
      i += match[0].length;
    } else if ((match = /^!\[((?:\\.|[^\]\\])*)\]\([^)]*\)/.exec(rest))) {
      buffer += match[1];
      i += match[0].length;
    } else if (
      (match = /^\[((?:\\.|[^\]\\])*)\]\(\s*(<[^>]*>|[^\s)]*)(?:\s+"[^"]*")?\s*\)/.exec(rest))
    ) {
      const href = match[2]!.replace(/^<|>$/g, "");
      flush();
      if (match[1])
        out.push(...parseInline(match[1], [...marks, { type: "link", attrs: { href } }]));
      i += match[0].length;
    } else if ((match = /^(\*\*|__)(?=\S)([\s\S]*?\S)\1/.exec(rest))) {
      wrap(match[2]!, { type: "bold" });
      i += match[0].length;
    } else if ((match = /^~~(?=\S)([\s\S]*?\S)~~/.exec(rest))) {
      wrap(match[1]!, { type: "strike" });
      i += match[0].length;
    } else if (
      (match = /^(\*|_)(?=\S)([\s\S]*?\S)\1/.exec(rest)) &&
      (match[1] === "*" || !/[\p{L}\p{N}]/u.test(source[i - 1] ?? " "))
    ) {
      wrap(match[2]!, { type: "italic" });
      i += match[0].length;
    } else if ((match = /^<(u|sub|sup)>([\s\S]*?)<\/\1>/.exec(rest))) {
      const type = { u: "underline", sub: "subscript", sup: "superscript" }[match[1]!]!;
      wrap(match[2]!, { type });
      i += match[0].length;
    } else {
      buffer += rest[0];
      i += 1;
    }
  }
  flush();
  return out;
}

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*)[^`]*$/;
const RULE = /^ {0,3}([-*_])( *\1){2,} *$/;
const HEADING = /^ {0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
const ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;
const DELIMITER = /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/;

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/(?<!\\)\|$/, "")
    .split(/(?<!\\)\|/)
    .map((cellText) => cellText.trim().replace(/\\\|/g, "|"));

function startsBlock(line: string, next: string | undefined): boolean {
  return (
    FENCE.test(line) ||
    RULE.test(line) ||
    HEADING.test(line) ||
    /^ {0,3}>/.test(line) ||
    ITEM.test(line) ||
    (line.includes("|") && next !== undefined && DELIMITER.test(next) && next.includes("-"))
  );
}

function parseBlocks(lines: string[]): RichTextJSON[] {
  const out: RichTextJSON[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    let match: RegExpExecArray | null;
    if (line.trim() === "") {
      i += 1;
    } else if ((match = FENCE.exec(line))) {
      const [, fence, language] = match;
      const body: string[] = [];
      i += 1;
      while (
        i < lines.length &&
        !new RegExp(`^ {0,3}${fence![0]}{${fence!.length},}\\s*$`).test(lines[i]!)
      ) {
        body.push(lines[i]!);
        i += 1;
      }
      i += 1;
      out.push({
        type: "codeBlock",
        ...(language ? { attrs: { language } } : {}),
        ...(body.length ? { content: [{ type: "text", text: body.join("\n") }] } : {}),
      });
    } else if (RULE.test(line)) {
      out.push({ type: "horizontalRule" });
      i += 1;
    } else if ((match = HEADING.exec(line))) {
      const content = parseInline(match[2]!);
      out.push({
        type: "heading",
        attrs: { level: Math.min(4, match[1]!.length) },
        ...(content.length ? { content } : {}),
      });
      i += 1;
    } else if (/^ {0,3}>/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && lines[i]!.trim() !== "") {
        body.push(lines[i]!.replace(/^ {0,3}> ?/, ""));
        i += 1;
      }
      out.push({ type: "blockquote", content: parseBlocks(body) });
    } else if (
      line.includes("|") &&
      lines[i + 1] !== undefined &&
      DELIMITER.test(lines[i + 1]!) &&
      lines[i + 1]!.includes("-")
    ) {
      const rows = [splitRow(line)];
      i += 2;
      while (i < lines.length && lines[i]!.trim() !== "" && lines[i]!.includes("|")) {
        rows.push(splitRow(lines[i]!));
        i += 1;
      }
      const width = Math.max(...rows.map((row) => row.length));
      out.push({
        type: "table",
        content: rows.map((row, index) => ({
          type: "tableRow",
          content: Array.from({ length: width }, (_, column) => {
            const content = parseInline(row[column] ?? "");
            return {
              type: index === 0 ? "tableHeader" : "tableCell",
              content: [content.length ? { type: "paragraph", content } : { type: "paragraph" }],
            };
          }),
        })),
      });
    } else if ((match = ITEM.exec(line))) {
      const base = match[1]!.length;
      const ordered = /\d/.test(match[2]!);
      const start = ordered ? Number.parseInt(match[2]!, 10) : 1;
      const entries: string[][] = [];
      let task = false;
      while (i < lines.length) {
        const current = lines[i]!;
        const item = ITEM.exec(current);
        if (item && item[1]!.length === base && /\d/.test(item[2]!) === ordered) {
          const body = item[3]!;
          if (/^\[[ xX]\]\s/.test(body)) task = true;
          entries.push([body]);
          i += 1;
        } else if (current.trim() === "") {
          // A blank line ends the list unless an indented line or an item follows it.
          const after = lines[i + 1];
          if (
            after !== undefined &&
            (/^\s{2,}\S/.test(after) || (ITEM.exec(after)?.[1]!.length ?? -1) >= base)
          ) {
            entries[entries.length - 1]!.push("");
            i += 1;
          } else break;
        } else if (
          entries.length > 0 &&
          /^\s+\S/.test(current) &&
          (current.search(/\S/) > base || item)
        ) {
          const width = (item ? 0 : Math.min(current.search(/\S/), base + 2)) || base + 2;
          entries[entries.length - 1]!.push(current.slice(Math.min(width, current.search(/\S/))));
          i += 1;
        } else break;
      }
      const rows = entries.map((entry) => {
        const [first = "", ...more] = entry;
        const check = /^\[([ xX])\]\s+(.*)$/.exec(first);
        const content = parseBlocks([check ? check[2]! : first, ...more]);
        const row: RichTextJSON = {
          type: task ? "taskItem" : "listItem",
          content: content.length ? content : [{ type: "paragraph" }],
        };
        if (task) row.attrs = { checked: check ? check[1]!.toLowerCase() === "x" : false };
        return row;
      });
      out.push({
        type: task ? "taskList" : ordered ? "orderedList" : "bulletList",
        ...(ordered && start !== 1 ? { attrs: { start } } : {}),
        content: rows,
      });
    } else {
      const body = [line];
      i += 1;
      while (i < lines.length && lines[i]!.trim() !== "" && !startsBlock(lines[i]!, lines[i + 1])) {
        body.push(lines[i]!);
        i += 1;
      }
      const joined = body.join("\n");
      const picture = /^!\[((?:\\.|[^\]\\])*)\]\(\s*(<[^>]*>|[^\s)]*)(?:\s+"([^"]*)")?\s*\)$/.exec(
        joined.trim(),
      );
      if (picture) {
        out.push({
          type: "image",
          attrs: {
            src: picture[2]!.replace(/^<|>$/g, ""),
            alt: picture[1],
            ...(picture[3] ? { title: picture[3] } : {}),
          },
        });
      } else {
        const content = parseInline(joined.trim());
        out.push(content.length ? { type: "paragraph", content } : { type: "paragraph" });
      }
    }
  }
  return out;
}

/** Reads Markdown into a document: headings, lists, task lists, quotes, code, tables, rules and
 * the inline marks. The result still goes through `normalizeDoc`. */
export function markdownToJson(markdown: string): RichTextJSON {
  const lines = markdown.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n");
  const content = parseBlocks(lines);
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

// ---------------------------------------------------------------------------------------------
// The value.
// ---------------------------------------------------------------------------------------------

/** What a form submits for a document in each format. */
export function serializeValue(
  value: Pick<RichTextValue, "html" | "json" | "markdown">,
  format: RichTextFormat,
): string {
  return format === "json"
    ? JSON.stringify(value.json)
    : format === "markdown"
      ? value.markdown
      : value.html;
}

/** Counts of a document, for the status line and the limit. */
export function measure(doc: RichTextJSON): { text: string; words: number; characters: number } {
  const plainText = jsonToText(doc);
  return {
    text: plainText,
    words: countWords(plainText),
    characters: plainText.replace(/\n/g, "").length,
  };
}
