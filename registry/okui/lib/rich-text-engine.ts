// SPDX-License-Identifier: Apache-2.0
//
// The editor behind the Rich Text Editor, on Tiptap and ProseMirror (MIT). This file is the only one
// that imports them, and the component loads it with a dynamic `import()` when an editor mounts, so
// a page that never shows one never downloads the library.
//
// The document model is a ProseMirror schema built from the features that are on: HTML is read
// through it and written from it, so only the tags, marks and attributes of those features can
// ever come out, and a link or a picture passes the address check on the way in and on the way out.

import { Editor, Extension, type Extensions } from "@tiptap/core";
import { Image } from "@tiptap/extension-image";
import { Link } from "@tiptap/extension-link";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TableKit } from "@tiptap/extension-table";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import { Plugin, PluginKey, type Transaction } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { StarterKit } from "@tiptap/starter-kit";

import {
  ALIGNMENTS,
  DIRECTIONS,
  LINK_REL,
  countWords,
  firstStrongDirection,
  isEmptyDoc,
  jsonToMarkdown,
  jsonToText,
  markdownToJson,
  normalizeDoc,
  resolveHref,
  safeHref,
  safeSrc,
  type RichTextAlign,
  type RichTextBlockStyle,
  type RichTextDirection,
  type RichTextFeature,
  type RichTextFormat,
  type RichTextJSON,
  type RichTextTool,
  type RichTextValue,
} from "@/lib/okui/rich-text";

export type { Editor };

// ---------------------------------------------------------------------------------------------
// The look of a block: its direction and its alignment.
// ---------------------------------------------------------------------------------------------

// Blocks that can carry a direction of their own. A list and its items take it together, or the
// marker would sit on one side and the text on the other.
const DIR_TYPES = [
  "paragraph",
  "heading",
  "blockquote",
  "bulletList",
  "orderedList",
  "taskList",
  "listItem",
  "taskItem",
];
const ALIGN_TYPES = ["paragraph", "heading"];

const asDirection = (value: string | null): RichTextDirection | null =>
  DIRECTIONS.includes(value as RichTextDirection) ? (value as RichTextDirection) : null;

const asAlign = (value: string | null): RichTextAlign | null =>
  ALIGNMENTS.includes(value as RichTextAlign) ? (value as RichTextAlign) : null;

type LookOptions = { direction: boolean; align: boolean; autoDirection: boolean };

// A block with no direction of its own is `auto` in the editor: the browser reads it from the first
// strong letter, so an Arabic paragraph, an English one and a mix sit side by side, each the way it
// reads, and a list marker lands on the side its text starts. It is a decoration, so it never
// reaches the HTML.
const autoDirection = new PluginKey("okuiAutoDirection");

function BlockLook({ direction, align, autoDirection: auto }: LookOptions) {
  return Extension.create({
    name: "blockLook",
    addGlobalAttributes() {
      const attributes = [];
      if (direction) {
        attributes.push({
          types: DIR_TYPES,
          attributes: {
            dir: {
              default: null,
              parseHTML: (element: HTMLElement) => asDirection(element.getAttribute("dir")),
              renderHTML: (attrs: Record<string, unknown>) =>
                attrs.dir ? { dir: String(attrs.dir) } : {},
            },
          },
        });
      }
      if (align) {
        attributes.push({
          types: ALIGN_TYPES,
          attributes: {
            align: {
              default: null,
              parseHTML: (element: HTMLElement) =>
                asAlign(
                  /(?:^|;)\s*text-align:\s*([a-z-]+)/i
                    .exec(element.getAttribute("style") ?? "")?.[1]
                    ?.toLowerCase() ?? null,
                ),
              renderHTML: (attrs: Record<string, unknown>) =>
                attrs.align && attrs.align !== "start"
                  ? { style: `text-align: ${String(attrs.align)}` }
                  : {},
            },
          },
        });
      }
      return attributes;
    },
    addProseMirrorPlugins() {
      if (!auto) return [];
      return [
        new Plugin({
          key: autoDirection,
          props: {
            decorations(state) {
              const found: Decoration[] = [];
              state.doc.descendants((node, pos) => {
                const name = node.type.name;
                if (!DIR_TYPES.includes(name) || node.attrs.dir) return;
                if (name === "paragraph" || name === "heading") {
                  // An empty block has no letter to follow, so it keeps the direction of the page.
                  if (node.content.size > 0) {
                    found.push(Decoration.node(pos, pos + node.nodeSize, { dir: "auto" }));
                  }
                  return;
                }
                // A list, an item or a quote holds blocks that carry their own `dir`, which `auto`
                // skips, so the direction is worked out from the text and set outright. That puts
                // the marker and the indent on the side the text starts.
                const direction = firstStrongDirection(node.textContent);
                if (direction)
                  found.push(Decoration.node(pos, pos + node.nodeSize, { dir: direction }));
              });
              return DecorationSet.create(state.doc, found);
            },
          },
        }),
      ];
    },
  });
}

// ---------------------------------------------------------------------------------------------
// Making an editor.
// ---------------------------------------------------------------------------------------------

export type EngineOptions = {
  element: HTMLElement;
  features: readonly RichTextFeature[];
  protocols: readonly string[];
  /** The content to start with: HTML, or a document that has been through `normalizeDoc`. */
  content: { html: string } | { json: RichTextJSON };
  maxLength?: number | undefined;
  editable: boolean;
  /** Read on each draw, so a new placeholder shows without making a new editor. */
  placeholder: () => string;
  /** What an empty line says while the caret is in it, or an empty string for nothing. Read on each draw. */
  hint?: () => string;
  /** The attributes of the editing surface, read on each update for the same reason. */
  attributes: () => Record<string, string>;
  /** `true` lets each block follow the first strong letter of its text. */
  autoDirection: boolean;
  onUpdate: () => void;
  onTransaction: () => void;
  onFocus: () => void;
  onBlur: () => void;
  /** Image files that were dropped or pasted; the editor leaves them to the caller. */
  onFiles?: ((files: File[]) => void) | undefined;
};

const MARKDOWN_HINT = /^(#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|```|~~~|\|.+\|$)|\*\*\S|\]\(|^- \[[ x]\]/m;

/** Plain text that was written as Markdown: it is read as Markdown when pasted. */
export function looksLikeMarkdown(text: string): boolean {
  return text.includes("\n")
    ? MARKDOWN_HINT.test(text)
    : /^(#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s)\S/.test(text);
}

export function createEngine(options: EngineOptions): Editor {
  const { features, protocols } = options;
  const on = (feature: RichTextFeature) => features.includes(feature);
  const lists = on("bulletList") || on("orderedList");

  const extensions: Extensions = [
    StarterKit.configure({
      bold: on("bold") ? {} : false,
      italic: on("italic") ? {} : false,
      underline: on("underline") ? {} : false,
      strike: on("strike") ? {} : false,
      code: on("code") ? {} : false,
      heading: on("heading") ? { levels: [1, 2, 3, 4] } : false,
      blockquote: on("blockquote") ? {} : false,
      codeBlock: on("codeBlock") ? {} : false,
      horizontalRule: on("horizontalRule") ? {} : false,
      bulletList: on("bulletList") ? {} : false,
      orderedList: on("orderedList") ? {} : false,
      listItem: lists ? {} : false,
      listKeymap: lists || on("taskList") ? {} : false,
      undoRedo: on("history") ? { depth: 100, newGroupDelay: 500 } : false,
      dropcursor: { width: 2 },
      // No empty paragraph is added after a last list or table: it would be a change the person
      // never made, one undo step and a stray `<p></p>` in the value. The gap cursor reaches the end.
      trailingNode: false,
      // The link is added below, with the attributes the editor allows and no others.
      link: false,
    }),
    BlockLook({
      direction: on("direction"),
      align: on("align"),
      autoDirection: options.autoDirection,
    }),
    CharacterCount.configure({ limit: options.maxLength ?? null, mode: "textSize" }),
    Placeholder.configure({
      // The placeholder of an empty document, and the hint on the empty paragraph the caret is in.
      placeholder: ({ editor, node, hasAnchor }) => {
        if (editor.isEmpty) return options.placeholder();
        if (!hasAnchor || !editor.isFocused || !editor.isEditable) return "";
        return node.type.name === "paragraph" ? (options.hint?.() ?? "") : "";
      },
      showOnlyCurrent: false,
      includeChildren: false,
      emptyNodeClass: "is-empty",
      emptyEditorClass: "is-editor-empty",
    }),
  ];

  if (on("link")) {
    extensions.push(
      Link.extend({
        // Only the address is read from pasted or loaded HTML. `rel` and `target` are ours, so a
        // pasted `rel="opener"` cannot come back out.
        addAttributes() {
          return {
            href: {
              default: null,
              parseHTML: (element: HTMLElement) =>
                safeHref(element.getAttribute("href"), protocols),
            },
          };
        },
      }).configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        defaultProtocol: "https",
        isAllowedUri: (url: string) => safeHref(url, protocols) !== null,
        HTMLAttributes: { rel: LINK_REL, target: "_blank" },
      }),
    );
  }
  if (on("subscript")) extensions.push(Subscript);
  if (on("superscript")) extensions.push(Superscript);
  if (on("taskList")) extensions.push(TaskList, TaskItem.configure({ nested: true }));
  if (on("image")) {
    extensions.push(
      Image.extend({
        addAttributes() {
          return {
            src: {
              default: null,
              parseHTML: (element: HTMLElement) => safeSrc(element.getAttribute("src")),
            },
            alt: { default: null },
            title: { default: null },
          };
        },
        parseHTML() {
          return [
            {
              tag: "img[src]",
              getAttrs: (element: HTMLElement | string) =>
                typeof element !== "string" && safeSrc(element.getAttribute("src")) ? null : false,
            },
          ];
        },
      }).configure({ inline: false, allowBase64: false }),
    );
  }
  if (on("table")) extensions.push(TableKit.configure({ table: { resizable: false } }));

  const editor = new Editor({
    element: options.element,
    extensions,
    content: "html" in options.content ? options.content.html : options.content.json,
    editable: options.editable,
    // A document that does not fit the schema is cleaned by it, not refused.
    enableContentCheck: false,
    editorProps: {
      attributes: options.attributes,
      handlePaste(_view, event) {
        const data = event.clipboardData;
        if (!data) return false;
        const files = [...data.files].filter((file) => file.type.startsWith("image/"));
        if (files.length > 0 && options.onFiles) {
          options.onFiles(files);
          return true;
        }
        const plain = data.getData("text/plain");
        if (
          plain &&
          !data.getData("text/html") &&
          !editor.isActive("codeBlock") &&
          looksLikeMarkdown(plain)
        ) {
          const doc = normalizeDoc(markdownToJson(plain), { features, protocols });
          editor
            .chain()
            .insertContent(doc.content ?? [])
            .run();
          return true;
        }
        return false;
      },
      handleDrop(_view, event, _slice, moved) {
        if (moved || !options.onFiles) return false;
        const files = [...(event.dataTransfer?.files ?? [])].filter((file) =>
          file.type.startsWith("image/"),
        );
        if (files.length === 0) return false;
        options.onFiles(files);
        return true;
      },
    },
    onUpdate: options.onUpdate,
    onTransaction: options.onTransaction,
    onFocus: options.onFocus,
    onBlur: options.onBlur,
  });
  return editor;
}

// ---------------------------------------------------------------------------------------------
// The value.
// ---------------------------------------------------------------------------------------------

/** What `content` takes for a value in one of the formats. */
export function contentFor(
  value: unknown,
  format: RichTextFormat,
  features: readonly RichTextFeature[],
  protocols: readonly string[],
): { html: string } | { json: RichTextJSON } {
  const clean = (doc: unknown) => ({ json: normalizeDoc(doc, { features, protocols }) });
  if (value && typeof value === "object") return clean(value);
  const text = typeof value === "string" ? value : "";
  if (format === "markdown") return clean(markdownToJson(text));
  if (format === "json") {
    try {
      return clean(JSON.parse(text));
    } catch {
      return clean(null);
    }
  }
  return { html: text };
}

/** Replaces the document, without reporting a change. One undo step. */
export function setDocument(
  editor: Editor,
  content: { html: string } | { json: RichTextJSON },
): void {
  // Marked as made by the program, so a Trigger Menu never opens on text that was set, not typed.
  editor
    .chain()
    .setMeta("okuiProgrammatic", true)
    .setContent("html" in content ? content.html : content.json, { emitUpdate: false })
    .run();
}

/** The value of the document now. Markdown is worked out when it is first read. */
export function readValue(editor: Editor): RichTextValue {
  const json = editor.getJSON() as RichTextJSON;
  const text = jsonToText(json);
  const count = editor.storage.characterCount as { characters: () => number } | undefined;
  let markdown: string | undefined;
  return {
    html: editor.getHTML(),
    json,
    get markdown() {
      return (markdown ??= jsonToMarkdown(json));
    },
    text,
    empty: isEmptyDoc(json),
    words: countWords(text),
    characters: count?.characters() ?? text.length,
  };
}

// ---------------------------------------------------------------------------------------------
// What the selection is.
// ---------------------------------------------------------------------------------------------

export type EngineState = {
  /** The toggles that are on at the selection. */
  active: Partial<Record<RichTextTool, boolean>>;
  block: RichTextBlockStyle;
  align: RichTextAlign;
  /** The direction set on the block, `auto` when it follows its text. */
  dir: RichTextDirection;
  link: string | null;
  inList: boolean;
  inTable: boolean;
  canUndo: boolean;
  canRedo: boolean;
  canIndent: boolean;
  canOutdent: boolean;
  empty: boolean;
  /** Whether a range of text is selected, rather than only a caret. */
  hasSelection: boolean;
};

const TOGGLES: [RichTextTool, string][] = [
  ["bold", "bold"],
  ["italic", "italic"],
  ["underline", "underline"],
  ["strike", "strike"],
  ["code", "code"],
  ["subscript", "subscript"],
  ["superscript", "superscript"],
  ["link", "link"],
  ["bulletList", "bulletList"],
  ["orderedList", "orderedList"],
  ["taskList", "taskList"],
  ["blockquote", "blockquote"],
  ["codeBlock", "codeBlock"],
];

export function readState(editor: Editor): EngineState {
  const { state } = editor;
  const active: EngineState["active"] = {};
  for (const [tool, name] of TOGGLES) {
    if (editor.schema.nodes[name] || editor.schema.marks[name]) {
      active[tool] = editor.isActive(name);
    }
  }
  const parent = state.selection.$from.parent;
  const level = parent.type.name === "heading" ? Number(parent.attrs.level) : 0;
  const block = (level >= 1 && level <= 4 ? `heading${level}` : "paragraph") as RichTextBlockStyle;
  const inTask = editor.isActive("taskItem");
  const inList = editor.isActive("listItem") || inTask;
  const can = editor.can();
  return {
    active,
    block,
    align: asAlign(parent.attrs.align as string | null) ?? "start",
    dir: asDirection(parent.attrs.dir as string | null) ?? "auto",
    link: editor.isActive("link") ? ((editor.getAttributes("link").href as string) ?? null) : null,
    inList,
    inTable: editor.isActive("table"),
    canUndo: editor.schema.nodes.doc ? can.undo?.() === true : false,
    canRedo: can.redo?.() === true,
    canIndent:
      inList && (inTask ? can.sinkListItem?.("taskItem") : can.sinkListItem?.("listItem")) === true,
    canOutdent:
      inList && (inTask ? can.liftListItem?.("taskItem") : can.liftListItem?.("listItem")) === true,
    empty: editor.isEmpty,
    hasSelection: !state.selection.empty,
  };
}

/** The direction the block at the caret reads in now, whether set or worked out from its text. */
export function effectiveDirection(editor: Editor): "ltr" | "rtl" {
  const { node } = editor.view.domAtPos(editor.state.selection.from);
  const element = node.nodeType === 1 ? (node as Element) : node.parentElement;
  return element && getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr";
}

// ---------------------------------------------------------------------------------------------
// What the tools do.
// ---------------------------------------------------------------------------------------------

function setBlockAttribute(
  editor: Editor,
  attribute: "dir" | "align",
  value: string | null,
): boolean {
  const types = attribute === "dir" ? DIR_TYPES : ALIGN_TYPES;
  return editor
    .chain()
    .command(({ tr, state }) => {
      const { from, to } = state.selection;
      let changed = false;
      state.doc.nodesBetween(from, to, (node, pos) => {
        if (types.includes(node.type.name)) {
          tr.setNodeMarkup(pos, undefined, { ...node.attrs, [attribute]: value });
          changed = true;
        }
      });
      return changed;
    })
    .run();
}

/** Sets the direction of the blocks in the selection: `auto` hands it back to the text. */
export function setDirection(editor: Editor, dir: RichTextDirection): boolean {
  return setBlockAttribute(editor, "dir", dir === "auto" ? null : dir);
}

/** Sets the alignment of the blocks in the selection. `start` is the default. */
export function setAlignment(editor: Editor, align: RichTextAlign): boolean {
  return setBlockAttribute(editor, "align", align === "start" ? null : align);
}

export type Insert = { href: string; text?: string };

/** Puts a link on the selection, or on the link the caret is in; with a collapsed selection it
 * writes the text of the link too. */
export function setLink(editor: Editor, { href, text }: Insert): boolean {
  const checked = resolveHref(href);
  if (!("href" in checked)) return false;
  const chain = editor.chain().focus();
  if (editor.isActive("link")) {
    chain.extendMarkRange("link").setLink({ href: checked.href });
    if (text)
      chain.insertContent({
        type: "text",
        text,
        marks: [{ type: "link", attrs: { href: checked.href } }],
      });
  } else if (editor.state.selection.empty) {
    chain.insertContent({
      type: "text",
      text: text || checked.href,
      marks: [{ type: "link", attrs: { href: checked.href } }],
    });
  } else {
    chain.setLink({ href: checked.href });
  }
  return chain.run();
}

export function removeLink(editor: Editor): boolean {
  return editor.chain().focus().extendMarkRange("link").unsetLink().run();
}

/** The text under the selection, for the link field to start with. */
export function selectedText(editor: Editor): string {
  const { from, to, empty } = editor.state.selection;
  return empty ? "" : editor.state.doc.textBetween(from, to, " ");
}

export function insertImage(editor: Editor, src: string, alt = ""): boolean {
  const safe = safeSrc(src);
  if (!safe) return false;
  return editor.chain().focus().setImage({ src: safe, alt }).run();
}

/** The actions of the table menu. */
export type TableAction =
  | "insert"
  | "rowAfter"
  | "columnAfter"
  | "deleteRow"
  | "deleteColumn"
  | "headerRow"
  | "delete";

export function runTable(editor: Editor, action: TableAction): boolean {
  const chain = editor.chain().focus();
  switch (action) {
    case "insert":
      return chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    case "rowAfter":
      return chain.addRowAfter().run();
    case "columnAfter":
      return chain.addColumnAfter().run();
    case "deleteRow":
      return chain.deleteRow().run();
    case "deleteColumn":
      return chain.deleteColumn().run();
    case "headerRow":
      return chain.toggleHeaderRow().run();
    case "delete":
      return chain.deleteTable().run();
  }
}

/**
 * Runs a tool on the selection. It never moves focus: a person at the toolbar stays there, and one
 * who clicked keeps the editor focused because the toolbar does not take the press. `arg` is the
 * block style (`heading2`), the alignment or the direction for the tools that take one.
 */
export function runTool(editor: Editor, tool: RichTextTool, arg?: string): boolean {
  const chain = editor.chain();
  switch (tool) {
    case "undo":
      return chain.undo().run();
    case "redo":
      return chain.redo().run();
    case "block": {
      const level = /^heading(\d)$/.exec(arg ?? "")?.[1];
      return level
        ? chain.setHeading({ level: Number(level) as 1 | 2 | 3 | 4 }).run()
        : chain.setParagraph().run();
    }
    case "bold":
      return chain.toggleBold().run();
    case "italic":
      return chain.toggleItalic().run();
    case "underline":
      return chain.toggleUnderline().run();
    case "strike":
      return chain.toggleStrike().run();
    case "code":
      return chain.toggleCode().run();
    case "subscript":
      return chain.toggleSubscript().run();
    case "superscript":
      return chain.toggleSuperscript().run();
    case "bulletList":
      return chain.toggleBulletList().run();
    case "orderedList":
      return chain.toggleOrderedList().run();
    case "taskList":
      return chain.toggleTaskList().run();
    case "indent":
      return chain.sinkListItem(editor.isActive("taskItem") ? "taskItem" : "listItem").run();
    case "outdent":
      return chain.liftListItem(editor.isActive("taskItem") ? "taskItem" : "listItem").run();
    case "blockquote":
      return chain.toggleBlockquote().run();
    case "codeBlock":
      return chain.toggleCodeBlock().run();
    case "horizontalRule":
      return chain.setHorizontalRule().run();
    case "align":
      return setAlignment(editor, (asAlign(arg ?? null) ?? "start") as RichTextAlign);
    case "direction": {
      const wanted = asDirection(arg ?? null);
      // With no argument the tool turns the block around: the other way from how it reads now.
      return setDirection(editor, wanted ?? (effectiveDirection(editor) === "rtl" ? "ltr" : "rtl"));
    }
    case "clear":
      return chain.unsetAllMarks().run();
    case "link":
    case "image":
    case "table":
      // These open a panel or a menu; the component runs them.
      return false;
  }
}

// ---------------------------------------------------------------------------------------------
// The editor, as a UI SDK Trigger Menu reads it.
// ---------------------------------------------------------------------------------------------

type Change =
  | { type: "input"; inserted: string; range: { start: number; end: number }; user: boolean }
  | { type: "selection" | "compositionstart" | "compositionend" };

/** The adapter a UI SDK Trigger Menu needs, over ProseMirror. An offset is a position in the document. */
export function createAdapter(editor: Editor) {
  const view = () => editor.view;
  return {
    get element(): HTMLElement | undefined {
      return editor.isDestroyed ? undefined : editor.view.dom;
    },
    // One character for each position, so an index in the text is an offset from the start: the
    // letters as they are, a leaf as U+FFFC and the edge of a block as a line break, which is what
    // makes the start of a line a place a trigger may begin.
    textBefore(length: number) {
      if (editor.isDestroyed) return null;
      const { selection, doc } = editor.state;
      const end = selection.from;
      const start = Math.max(0, end - length);
      const chars: string[] = Array.from({ length: end - start }, () => "\n");
      doc.nodesBetween(start, end, (node, pos) => {
        if (node.isText && node.text) {
          for (let at = Math.max(pos, start); at < Math.min(pos + node.nodeSize, end); at++) {
            chars[at - start] = node.text[at - pos] ?? "\n";
          }
        } else if (node.isLeaf && pos >= start && pos < end) {
          chars[pos - start] = "\uFFFC";
        }
        return true;
      });
      return { text: chars.join(""), offset: start };
    },
    selection() {
      if (editor.isDestroyed || !editor.isFocused) return null;
      const { from, to } = editor.state.selection;
      return { start: from, end: to };
    },
    rectAt(offset: number) {
      if (editor.isDestroyed) return null;
      try {
        const at = Math.min(Math.max(offset, 0), editor.state.doc.content.size);
        const rect = view().coordsAtPos(at);
        return { x: rect.left, y: rect.top, width: 0, height: rect.bottom - rect.top };
      } catch {
        return null;
      }
    },
    replace(range: { start: number; end: number }, content: unknown) {
      if (editor.isDestroyed || typeof content !== "string") return;
      editor.chain().focus().insertContentAt({ from: range.start, to: range.end }, content).run();
    },
    subscribe(listener: (change: Change) => void) {
      const onTransaction = ({ transaction }: { transaction: Transaction }) => {
        if (transaction.docChanged) {
          const step = transaction.steps[0] as
            | {
                from?: number;
                to?: number;
                slice?: {
                  content: {
                    size: number;
                    textBetween: (from: number, to: number, separator: string) => string;
                  };
                };
              }
            | undefined;
          const from = step?.from ?? transaction.selection.from;
          const to = step?.to ?? from;
          const inserted = step?.slice?.content.textBetween(0, step.slice.content.size, "\n") ?? "";
          listener({
            type: "input",
            inserted,
            range: { start: from, end: to },
            user:
              transaction.getMeta("okuiProgrammatic") !== true &&
              transaction.getMeta("preventUpdate") !== true,
          });
        } else if (transaction.selectionSet) {
          listener({ type: "selection" });
        }
      };
      const dom = editor.view.dom;
      const start = () => listener({ type: "compositionstart" });
      const end = () => listener({ type: "compositionend" });
      editor.on("transaction", onTransaction);
      dom.addEventListener("compositionstart", start);
      dom.addEventListener("compositionend", end);
      return () => {
        editor.off("transaction", onTransaction);
        dom.removeEventListener("compositionstart", start);
        dom.removeEventListener("compositionend", end);
      };
    },
    composing: () => !editor.isDestroyed && editor.view.composing,
  };
}
