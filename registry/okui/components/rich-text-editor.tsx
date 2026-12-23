// SPDX-License-Identifier: Apache-2.0
"use client";

import { useFieldControl } from "@ui-sdk/react/field";
import { shortcuts, useShortcut } from "@ui-sdk/react/shortcuts";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/okui/menu";
import { Popover, PopoverContent, PopoverTitle } from "@/components/okui/popover";
import {
  TriggerMenu,
  TriggerMenuContent,
  type TriggerMenuData,
} from "@/components/okui/trigger-menu";
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggle,
  createToolbarController,
} from "@/components/okui/toolbar";
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@/components/okui/tooltip";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { FIELD_BOX, fieldFocus } from "@/lib/okui/control";
import type { IconData } from "@/lib/okui/icon-render";
import { AlignCenterIcon } from "@/lib/okui/icons/align-center";
import { AlignJustifyIcon } from "@/lib/okui/icons/align-justify";
import { AlignLeftIcon } from "@/lib/okui/icons/align-left";
import { AlignRightIcon } from "@/lib/okui/icons/align-right";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { ClearFormattingIcon } from "@/lib/okui/icons/clear-formatting";
import { CodeIcon } from "@/lib/okui/icons/code";
import { CodeSquareIcon } from "@/lib/okui/icons/code-square";
import { Heading1Icon } from "@/lib/okui/icons/heading-1";
import { Heading2Icon } from "@/lib/okui/icons/heading-2";
import { Heading3Icon } from "@/lib/okui/icons/heading-3";
import { ImageIcon } from "@/lib/okui/icons/image";
import { IndentDecreaseIcon } from "@/lib/okui/icons/indent-decrease";
import { IndentIncreaseIcon } from "@/lib/okui/icons/indent-increase";
import { LinkIcon } from "@/lib/okui/icons/link";
import { ListIcon } from "@/lib/okui/icons/list";
import { ListCheckIcon } from "@/lib/okui/icons/list-check";
import { ListOrderedIcon } from "@/lib/okui/icons/list-ordered";
import { MinusIcon } from "@/lib/okui/icons/minus";
import { ParagraphIcon } from "@/lib/okui/icons/paragraph";
import { QuoteIcon } from "@/lib/okui/icons/quote";
import { RedoIcon } from "@/lib/okui/icons/redo";
import { SubscriptIcon } from "@/lib/okui/icons/subscript";
import { SuperscriptIcon } from "@/lib/okui/icons/superscript";
import { TableIcon } from "@/lib/okui/icons/table";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextDirectionLtrIcon } from "@/lib/okui/icons/text-direction-ltr";
import { TextDirectionRtlIcon } from "@/lib/okui/icons/text-direction-rtl";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextStrikethroughIcon } from "@/lib/okui/icons/text-strikethrough";
import { TextUnderlineIcon } from "@/lib/okui/icons/text-underline";
import { UndoIcon } from "@/lib/okui/icons/undo";
import { UploadIcon } from "@/lib/okui/icons/upload";
import type { EngineState, Editor, TableAction } from "@/lib/okui/rich-text-engine";
import {
  DEFAULT_FEATURES,
  DEFAULT_FLOATING_TOOLBAR,
  LINK_PROTOCOLS,
  SLASH_MARKS,
  TOOLBAR_KEYS,
  TOOL_KEYS,
  resolveHref,
  resolveToolbar,
  serializeValue,
  slashBlocks,
  toolEnabled,
  type RichTextAlign,
  type RichTextBlockStyle,
  type RichTextDirection,
  type RichTextFeature,
  type RichTextFormat,
  type RichTextJSON,
  type RichTextTool,
  type RichTextToolbarItem,
  type RichTextValue,
  type SlashBlock,
} from "@/lib/okui/rich-text";
import { cn } from "@/lib/utils";

type Size = "sm" | "default" | "lg";
type Engine = typeof import("@/lib/okui/rich-text-engine");
/** Which toolbar a panel belongs to, so only one of the two draws it. */
type Host = "fixed" | "floating";

// ---------------------------------------------------------------------------------------------
// Looks.
// ---------------------------------------------------------------------------------------------

// Component tokens (rule 13), set on the root:
//   --ok-rich-text-editor-edge   the color of the lines the document itself draws (a quote, a rule, a
//                                table); the editor has no edge of its own
// The writing area takes its text from the control size of the same name, and its padding from the
// space tokens: `sm` is the `sm` control, `default` the `md` and `lg` the `xl` (16px, so the text of
// a long document reads at the size of a page).
const TEXT: Record<Size, string> = {
  sm: "text-(length:--ok-control-sm-text) leading-(--ok-control-sm-leading) max-md:text-base",
  default: "text-(length:--ok-control-md-text) leading-(--ok-control-md-leading) max-md:text-base",
  lg: "text-(length:--ok-control-xl-text) leading-(--ok-control-xl-leading)",
};

// The room around the text. A bare editor has none at its sides: the text starts and ends at its edges.
const PAD: Record<Size, { area: string; own: string }> = {
  sm: {
    area: "[&_.ProseMirror]:px-(--ok-control-sm-px) [&_.ProseMirror]:py-(--ok-space-stack-sm)",
    own: "px-(--ok-control-sm-px) py-(--ok-space-stack-sm)",
  },
  default: {
    area: "[&_.ProseMirror]:px-(--ok-space-inset-sm) [&_.ProseMirror]:py-(--ok-space-stack-md)",
    own: "px-(--ok-space-inset-sm) py-(--ok-space-stack-md)",
  },
  lg: {
    area: "[&_.ProseMirror]:px-(--ok-space-inset-md) [&_.ProseMirror]:py-(--ok-space-stack-lg)",
    own: "px-(--ok-space-inset-md) py-(--ok-space-stack-lg)",
  },
};

/** Gives a node to a function ref or an object ref, whichever the Field handed over. */
function assignRef(target: unknown, node: HTMLInputElement | null) {
  if (typeof target === "function") target(node);
  else if (target && typeof target === "object") {
    (target as React.RefObject<HTMLInputElement | null>).current = node;
  }
}

// The document. Classes are written out in full, since Tailwind finds them by reading the source.
// Spacing between blocks, the heading sizes, lists, quote, code, tables, pictures and the marks the
// editor draws itself (the placeholder, the selected block, the drop line).
const CONTENT = [
  "[&_.ProseMirror]:min-h-full [&_.ProseMirror]:outline-none [&_.ProseMirror]:break-words",
  "[&_.ProseMirror>*+*]:mt-3",
  "[&_h1]:text-2xl [&_h1]:leading-tight [&_h1]:font-semibold",
  "[&_h2]:text-xl [&_h2]:leading-tight [&_h2]:font-semibold",
  "[&_h3]:text-lg [&_h3]:leading-snug [&_h3]:font-semibold",
  "[&_h4]:text-base [&_h4]:leading-snug [&_h4]:font-semibold",
  "[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:ps-0 [&_ol]:ps-0 [&_li:not([data-type=taskItem])]:ms-6",
  "[&_li>p]:my-0 [&_li+li]:mt-1 [&_li>:is(ul,ol)]:mt-1",
  "[&_ul[data-type=taskList]]:list-none",
  "[&_li[data-type=taskItem]]:flex [&_li[data-type=taskItem]]:items-start [&_li[data-type=taskItem]]:gap-2",
  "[&_li[data-type=taskItem]>label]:mt-[0.2em] [&_li[data-type=taskItem]>label]:shrink-0",
  "[&_li[data-type=taskItem]>div]:min-w-0 [&_li[data-type=taskItem]>div]:flex-1",
  "[&_li[data-type=taskItem]_input]:size-4 [&_li[data-type=taskItem]_input]:accent-foreground",
  "[&_li[data-type=taskItem][data-checked=true]>div]:text-muted-foreground [&_li[data-type=taskItem][data-checked=true]>div]:line-through",
  "[&_blockquote]:border-s-2 [&_blockquote]:border-(--ok-rich-text-editor-edge) [&_blockquote]:ps-4 [&_blockquote]:text-muted-foreground",
  "[&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-2 [&_a]:decoration-foreground/50 hover:[&_a]:decoration-foreground [&_a]:cursor-pointer",
  "[&_code]:rounded-(--ok-radius-control-xs) [&_code]:bg-(--ok-fill-2) [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em]",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-(--ok-radius-control) [&_pre]:bg-(--ok-fill-2) [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-sm [&_pre]:text-start [&_pre]:[direction:ltr] [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_hr]:my-4 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-(--ok-rich-text-editor-edge)",
  "[&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-(--ok-radius-control)",
  "[&_table]:w-full [&_table]:table-fixed [&_table]:border-collapse [&_th]:border [&_td]:border [&_th]:border-(--ok-rich-text-editor-edge) [&_td]:border-(--ok-rich-text-editor-edge) [&_th]:bg-(--ok-fill-2) [&_th]:p-2 [&_td]:p-2 [&_th]:text-start [&_td]:align-top [&_th]:font-semibold [&_td>p]:my-0 [&_th>p]:my-0 [&_.selectedCell]:bg-(--ok-fill-3)",
  "[&_.is-empty]:before:pointer-events-none [&_.is-empty]:before:float-start [&_.is-empty]:before:h-0 [&_.is-empty]:before:text-muted-foreground [&_.is-empty]:before:content-[attr(data-placeholder)]",
  "[&_.ProseMirror-selectednode]:outline-2 [&_.ProseMirror-selectednode]:outline-solid [&_.ProseMirror-selectednode]:outline-(--ok-ring-color)",
  "[&_.ProseMirror-gapcursor:after]:border-foreground",
  "[&_.ProseMirror_sub]:text-[0.75em] [&_.ProseMirror_sup]:text-[0.75em]",
].join(" ");

// ---------------------------------------------------------------------------------------------
// The tools.
// ---------------------------------------------------------------------------------------------

const ICONS: Record<RichTextTool, IconData> = {
  undo: UndoIcon,
  redo: RedoIcon,
  block: ParagraphIcon,
  bold: TextBoldIcon,
  italic: TextItalicIcon,
  underline: TextUnderlineIcon,
  strike: TextStrikethroughIcon,
  code: CodeIcon,
  subscript: SubscriptIcon,
  superscript: SuperscriptIcon,
  link: LinkIcon,
  bulletList: ListIcon,
  orderedList: ListOrderedIcon,
  taskList: ListCheckIcon,
  outdent: IndentDecreaseIcon,
  indent: IndentIncreaseIcon,
  blockquote: QuoteIcon,
  codeBlock: CodeSquareIcon,
  horizontalRule: MinusIcon,
  align: AlignLeftIcon,
  direction: TextDirectionLtrIcon,
  image: ImageIcon,
  table: TableIcon,
  clear: ClearFormattingIcon,
};

const ALIGN_ICONS: Record<RichTextAlign, IconData> = {
  start: AlignLeftIcon,
  center: AlignCenterIcon,
  end: AlignRightIcon,
  justify: AlignJustifyIcon,
};

const BLOCKS: RichTextBlockStyle[] = ["paragraph", "heading1", "heading2", "heading3", "heading4"];
const TABLE_ACTIONS: TableAction[] = [
  "insert",
  "rowAfter",
  "columnAfter",
  "deleteRow",
  "deleteColumn",
  "headerRow",
  "delete",
];

// Toggles that show their state with `aria-pressed`.
const TOGGLES: RichTextTool[] = [
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "subscript",
  "superscript",
  "bulletList",
  "orderedList",
  "taskList",
  "blockquote",
  "codeBlock",
];

// ---------------------------------------------------------------------------------------------
// The component.
// ---------------------------------------------------------------------------------------------

type RichTextEditorHandle = {
  focus: (options?: { at?: "start" | "end" }) => void;
  blur: () => void;
  clear: () => void;
  /** The value now, or `null` while the editor is still loading. */
  getValue: () => RichTextValue | null;
  /** The document as HTML, Markdown or plain text, with one block to a line. */
  getHTML: () => string;
  getMarkdown: () => string;
  getText: () => string;
  /** Replaces the document from HTML or Markdown, as one undo step. */
  setHTML: (html: string) => void;
  setMarkdown: (markdown: string) => void;
  /** Replaces the document, as one undo step. */
  setValue: (value: string | RichTextJSON, format?: RichTextFormat) => void;
  insertText: (text: string) => void;
  undo: () => void;
  redo: () => void;
  /** Runs a tool: `run("block", "heading2")`, `run("align", "center")`, `run("bold")`. */
  run: (tool: RichTextTool, argument?: string) => void;
  /** The Tiptap editor, once it has loaded: for an extension or an adapter of your own. */
  editor: Editor | null;
  /** The editing surface, once it has loaded. */
  element: HTMLElement | null;
};

type RichTextEditorProps = {
  /** The document, as HTML, Markdown or JSON (see `format`), for a controlled editor. */
  value?: string | RichTextJSON;
  defaultValue?: string | RichTextJSON;
  /** How a string `value` and the form value are written. Default `"html"`. */
  format?: RichTextFormat;
  /** Called after each edit with the document in every format. Markdown is worked out when read. */
  onValueChange?: (value: RichTextValue) => void;
  /** What a document may contain. Left out, everything but images and tables. */
  features?: readonly RichTextFeature[];
  /** The controls and their order, with `"|"` for a separator; `false` for no toolbar. */
  toolbar?: readonly RichTextToolbarItem[] | false;
  /**
   * A toolbar that floats over the selected text. `true` gives the usual marks, a link and a
   * quote; an array names the tools. It can stand alone (`toolbar={false}`) or beside the fixed one.
   */
  floatingToolbar?: boolean | readonly RichTextToolbarItem[];
  /** The menu of blocks that opens on `/` at the start of a line or after a space. On by default. */
  slashMenu?: boolean;
  /** What an empty line says while the caret is in it. Default "Type / for blocks". */
  blockHint?: string;
  /** Called when undo or redo becomes available or unavailable, for buttons of your own. */
  onHistoryChange?: (state: { canUndo: boolean; canRedo: boolean }) => void;
  placeholder?: string;
  /** The most characters the document takes; typing and pasting stop at it. */
  maxLength?: number;
  /** Shows the words and the characters under the text. */
  showCount?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** Submits the document in a form, in the `format`. */
  name?: string;
  autoFocus?: boolean;
  /** The direction of the text. `auto` lets each block follow its first strong letter. */
  dir?: RichTextDirection;
  /** The look: `soft` (default), a fill with no edge, or `bare`, with no box. */
  variant?: FieldVariant;
  /** Adds the soft halo around the focus mark. Off by default, as on every field. */
  focusRing?: boolean;
  /** A `bare` field only: a thin line under the text while it has the keyboard focus, in the mark
   * color. Without it a bare field shows nothing but the caret. Means nothing on `soft`. */
  focusLine?: boolean;
  size?: Size;
  /** The least height of the writing area. A number is pixels. */
  minHeight?: number | string;
  /** The most height of the writing area before it scrolls. A number is pixels. */
  maxHeight?: number | string;
  /** Fills the height of its container and scrolls inside, instead of growing. */
  fill?: boolean;
  /** The link protocols a link may have. Default `https`, `http`, `mailto` and `tel`. */
  protocols?: readonly string[];
  /** Turns a dropped, pasted or chosen picture into an address. Without it, only an address can be used. */
  onUpload?: (file: File) => Promise<string>;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  ref?: React.Ref<RichTextEditorHandle>;
};

const length = (value: number | string | undefined) =>
  typeof value === "number" ? `${value}px` : value;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * A rich text editor on Tiptap (ProseMirror) that loads when it first shows: a toolbar of the
 * formats, links, pictures and tables, Markdown shortcuts as you type, clean paste, a direction
 * and an alignment for each block, and a value in HTML, Markdown or JSON. The HTML it gives is
 * written from its schema, so only the tags of the features that are on can come out. Name it with
 * a Field label or an `aria-label`.
 */
function RichTextEditor({
  value,
  defaultValue,
  format = "html",
  onValueChange,
  features = DEFAULT_FEATURES,
  toolbar,
  floatingToolbar = false,
  slashMenu = true,
  blockHint,
  onHistoryChange,
  placeholder,
  maxLength,
  showCount = false,
  readOnly = false,
  disabled = false,
  required = false,
  name,
  autoFocus = false,
  dir = "auto",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  size = "default",
  minHeight,
  maxHeight,
  fill = false,
  protocols = LINK_PROTOCOLS,
  onUpload,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ref,
}: RichTextEditorProps) {
  const messages = useMessages();
  const text = messages.richText;
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const field = useFieldControl();
  const scope = `okui-rte-${React.useId()}`;
  const editable = !readOnly && !disabled;

  const featuresKey = features.join(",");
  const protocolsKey = protocols.join(",");
  const stableFeatures = React.useMemo(() => [...features], [featuresKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const stableProtocols = React.useMemo(() => [...protocols], [protocolsKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const items = React.useMemo(
    () => (toolbar === false ? [] : resolveToolbar(toolbar, stableFeatures)),
    [toolbar, stableFeatures],
  );

  const floatingItems = React.useMemo(
    () =>
      floatingToolbar === false
        ? []
        : resolveToolbar(
            floatingToolbar === true ? DEFAULT_FLOATING_TOOLBAR : floatingToolbar,
            stableFeatures,
          ),
    [floatingToolbar, stableFeatures],
  );
  const slashItems = React.useMemo(() => slashBlocks(stableFeatures), [stableFeatures]);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const floatingRef = React.useRef<HTMLDivElement>(null);
  const mountRef = React.useRef<HTMLDivElement>(null);
  const engineRef = React.useRef<Engine | null>(null);
  const [editor, setEditor] = React.useState<Editor | null>(null);
  const [loadedEngine, setLoadedEngine] = React.useState<Engine | null>(null);
  const [state, setState] = React.useState<EngineState | null>(null);
  const [counts, setCounts] = React.useState({ words: 0, characters: 0 });
  const [empty, setEmpty] = React.useState(true);
  const [serialized, setSerialized] = React.useState(() =>
    typeof (value ?? defaultValue) === "string" ? String(value ?? defaultValue) : "",
  );
  const [status, setStatus] = React.useState("");
  const [panel, setPanel] = React.useState<{ tool: "link" | "image"; host: Host } | null>(null);
  const [focused, setFocused] = React.useState(false);
  const controller = React.useMemo(() => createToolbarController(), []);
  const floatingController = React.useMemo(() => createToolbarController(), []);

  // The latest of everything the editor calls back, so a new function never makes a new editor.
  const latest = React.useRef({
    onValueChange,
    format,
    placeholder: placeholder ?? text.placeholder,
    editable,
    name: Boolean(name) || required,
    labels: {
      ariaLabel,
      ariaLabelledBy,
      ariaDescribedBy,
      ariaInvalid,
      id,
      dir,
      fieldProps: undefined as Record<string, unknown> | undefined,
    },
    onUpload,
    text,
    hint: "",
    onHistoryChange,
  });
  const fieldProps = field?.props({}) as Record<string, unknown> | undefined;
  // The Field's props are a new object each render: what the editor reads from them is a string.
  const fieldKey = ["aria-labelledby", "aria-describedby", "aria-invalid"]
    .map((key) => String(fieldProps?.[key] ?? ""))
    .join("|");
  const snapshot = {
    onValueChange,
    format,
    placeholder: placeholder ?? text.placeholder,
    editable,
    name: Boolean(name) || required,
    labels: { ariaLabel, ariaLabelledBy, ariaDescribedBy, ariaInvalid, id, dir, fieldProps },
    onUpload,
    text,
    hint: slashMenu && editable && slashItems.length > 0 ? (blockHint ?? text.blockHint) : "",
    onHistoryChange,
  };
  React.useInsertionEffect(() => {
    latest.current = snapshot;
  });

  const lastEmitted = React.useRef<string | null>(null);
  const lastDoc = React.useRef<RichTextJSON | null>(null);
  const announced = React.useRef({ limit: false });

  const announce = React.useCallback((message: string) => {
    // The same sentence twice in a row would not be read again: a trailing space makes it new.
    setStatus((current) => (current === message ? `${message} ` : message));
  }, []);

  // Pictures: an address needs nothing; a file needs `onUpload`.
  const insertFiles = React.useCallback(
    async (files: File[], instance: Editor, engine: Engine) => {
      const upload = latest.current.onUpload;
      if (!upload) return;
      for (const file of files) {
        try {
          announce(latest.current.text.image.uploading);
          const src = await upload(file);
          if (engine.insertImage(instance, src, file.name.replace(/\.[^.]+$/, ""))) {
            announce(latest.current.text.image.added);
          } else announce(latest.current.text.image.invalid);
        } catch {
          announce(latest.current.text.image.failed);
        }
      }
    },
    [announce],
  );

  const history = React.useRef({ canUndo: false, canRedo: false });
  const sync = React.useCallback((instance: Editor, engine: Engine) => {
    const next = engine.readState(instance);
    setState((current) => (current && same(current, next) ? current : next));
    if (next.canUndo !== history.current.canUndo || next.canRedo !== history.current.canRedo) {
      history.current = { canUndo: next.canUndo, canRedo: next.canRedo };
      latest.current.onHistoryChange?.(history.current);
    }
  }, []);

  // The editor loads when the component first mounts, or when what the schema is built from changes.
  React.useEffect(() => {
    let cancelled = false;
    let created: Editor | null = null;
    void import("@/lib/okui/rich-text-engine")
      .then((engine) => {
        const mount = mountRef.current;
        if (cancelled || !mount) return;
        engineRef.current = engine;
        setLoadedEngine(engine);
        const initial = value ?? defaultValue;
        const content = lastDoc.current
          ? { json: lastDoc.current }
          : engine.contentFor(initial, latest.current.format, stableFeatures, stableProtocols);
        const instance = engine.createEngine({
          element: mount,
          features: stableFeatures,
          protocols: stableProtocols,
          content,
          maxLength,
          editable: latest.current.editable,
          placeholder: () => latest.current.placeholder,
          hint: () => latest.current.hint,
          autoDirection: dir === "auto",
          attributes: () => {
            const now = latest.current.labels;
            const own = (now.fieldProps ?? {}) as Record<string, string | undefined>;
            const attributes: Record<string, string> = {
              role: "textbox",
              "aria-multiline": "true",
              class: "ok-rte-surface",
              spellcheck: "true",
            };
            const labelledBy = now.ariaLabelledBy ?? own["aria-labelledby"];
            const describedBy = [now.ariaDescribedBy, own["aria-describedby"]]
              .filter(Boolean)
              .join(" ");
            if (now.ariaLabel) attributes["aria-label"] = now.ariaLabel;
            else if (!labelledBy) attributes["aria-label"] = latest.current.text.label;
            if (labelledBy) attributes["aria-labelledby"] = labelledBy;
            if (describedBy) attributes["aria-describedby"] = describedBy;
            if (
              now.ariaInvalid === true ||
              now.ariaInvalid === "true" ||
              own["aria-invalid"] === "true"
            )
              attributes["aria-invalid"] = "true";
            if (!latest.current.editable) attributes["aria-readonly"] = "true";
            if (now.dir !== "auto") attributes.dir = now.dir;
            if (now.id) attributes.id = now.id;
            attributes["aria-placeholder"] = latest.current.placeholder;
            return attributes;
          },
          onUpdate: () => {
            const next = engine.readValue(instance);
            lastDoc.current = next.json;
            const form = latest.current.format;
            const out = serializeValue(next, form);
            lastEmitted.current = out;
            setCounts({ words: next.words, characters: next.characters });
            setEmpty(next.empty);
            if (latest.current.name) setSerialized(next.empty ? "" : out);
            if (maxLength !== undefined) {
              const full = next.characters >= maxLength;
              if (full && !announced.current.limit) announce(latest.current.text.limitReached);
              announced.current.limit = full;
            }
            latest.current.onValueChange?.(next);
          },
          onTransaction: () => sync(instance, engine),
          onFocus: () => undefined,
          onBlur: () => undefined,
          onFiles: (files) => void insertFiles(files, instance, engine),
        });
        created = instance;
        lastDoc.current = instance.getJSON() as RichTextJSON;
        lastEmitted.current =
          typeof initial === "string" ? initial : initial ? JSON.stringify(initial) : "";
        const first = engine.readValue(instance);
        setCounts({ words: first.words, characters: first.characters });
        setEmpty(first.empty);
        if (latest.current.name)
          setSerialized(first.empty ? "" : serializeValue(first, latest.current.format));
        sync(instance, engine);
        setEditor(instance);
        if (autoFocus) instance.commands.focus("end");
      })
      .catch((error: unknown) => {
        // The library failed to load or the content failed to parse: the box stays, empty and busy.
        console.error("[okui] The rich text editor could not start.", error);
      });
    return () => {
      cancelled = true;
      created?.destroy();
      setEditor(null);
      setLoadedEngine(null);
    };
    // The schema and the limit are fixed for an editor; changing them builds a new one that keeps the text.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [featuresKey, protocolsKey, maxLength, dir === "auto"]);

  // A controlled value that is not what the editor last said is a new document.
  React.useEffect(() => {
    const engine = engineRef.current;
    if (!editor || !engine || value === undefined) return;
    const incoming = typeof value === "string" ? value : JSON.stringify(value);
    if (incoming === lastEmitted.current) return;
    lastEmitted.current = incoming;
    engine.setDocument(editor, engine.contentFor(value, format, stableFeatures, stableProtocols));
    lastDoc.current = editor.getJSON() as RichTextJSON;
  }, [editor, value, format, stableFeatures, stableProtocols]);

  // What can change without a new editor: whether it is editable, and its labels and placeholder.
  React.useEffect(() => {
    if (!editor) return;
    editor.setEditable(editable, false);
    editor.view.dispatch(editor.state.tr);
  }, [
    editor,
    editable,
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
    ariaInvalid,
    id,
    placeholder,
    text,
    fieldKey,
  ]);

  // Where a panel opens: on the floating toolbar while it is over a selection, else on the fixed one.
  const shown = items.length > 0 && !readOnly;
  const host: Host =
    floatingItems.length > 0 && (state?.hasSelection === true || !shown) ? "floating" : "fixed";
  const floatingShown =
    editable &&
    editor !== null &&
    floatingItems.length > 0 &&
    ((state?.hasSelection === true && focused) || panel?.host === "floating");

  const act = React.useCallback(
    (tool: RichTextTool, argument?: string) => {
      const engine = engineRef.current;
      if (!editor || !engine || !latest.current.editable) return;
      if (tool === "link" || tool === "image") {
        setPanel({ tool, host });
        return;
      }
      engine.runTool(editor, tool, argument);
      const now = engine.readState(editor);
      const words = latest.current.text;
      if (TOGGLES.includes(tool)) {
        announce((now.active[tool] ? words.on : words.off)(words.tools[tool]));
      } else if (tool === "block") announce(words.blocks[now.block]);
      else if (tool === "align") announce(words.alignments[now.align]);
      else if (tool === "direction") announce(words.directions[now.dir]);
      else announce(words.tools[tool]);
    },
    [editor, announce, host],
  );

  const handle = React.useMemo<RichTextEditorHandle>(
    () => ({
      focus: (options) => void editor?.commands.focus(options?.at === "start" ? "start" : "end"),
      blur: () => void editor?.commands.blur(),
      clear: () => void editor?.commands.clearContent(true),
      getValue: () => (editor && engineRef.current ? engineRef.current.readValue(editor) : null),
      getHTML: () => editor?.getHTML() ?? "",
      getMarkdown: () =>
        editor && engineRef.current ? (engineRef.current.readValue(editor).markdown ?? "") : "",
      getText: () =>
        editor && engineRef.current ? (engineRef.current.readValue(editor).text ?? "") : "",
      setHTML: (html) => {
        const engine = engineRef.current;
        if (editor && engine) {
          engine.setDocument(
            editor,
            engine.contentFor(html, "html", stableFeatures, stableProtocols),
          );
        }
      },
      setMarkdown: (markdown) => {
        const engine = engineRef.current;
        if (editor && engine) {
          engine.setDocument(
            editor,
            engine.contentFor(markdown, "markdown", stableFeatures, stableProtocols),
          );
        }
      },
      setValue: (next, as = latest.current.format) => {
        const engine = engineRef.current;
        if (editor && engine) {
          engine.setDocument(editor, engine.contentFor(next, as, stableFeatures, stableProtocols));
        }
      },
      insertText: (insert) => void editor?.chain().focus().insertContent(insert).run(),
      undo: () => void editor?.chain().undo().run(),
      redo: () => void editor?.chain().redo().run(),
      run: (tool, argument) => act(tool, argument),
      editor,
      element: editor?.view.dom ?? null,
    }),
    [editor, act, stableFeatures, stableProtocols],
  );
  React.useImperativeHandle(ref, () => handle, [handle]);

  const invalid = ariaInvalid === true || ariaInvalid === "true";
  const showFooter = showCount || maxLength !== undefined;

  // The shortcuts work while the focus is in the editor, its toolbar or one of its panels.
  const setScope = (on: boolean) => shortcuts.setScope(scope, on);
  const leave = (event: React.FocusEvent) => {
    if (!rootRef.current?.contains(event.relatedTarget as Node | null)) {
      setScope(false);
      setFocused(false);
    }
  };

  const common: ToolbarCommon = {
    state,
    ready: editor !== null && editable,
    act,
    panel,
    setPanel,
    editor,
    engine: loadedEngine,
    hasUpload: onUpload !== undefined,
    uploadImage: (file) =>
      editor && loadedEngine ? insertFiles([file], editor, loadedEngine) : Promise.resolve(),
    announce,
    stableProtocols,
  };

  const enabledTools = (Object.keys(TOOL_KEYS) as RichTextTool[]).filter((tool) =>
    toolEnabled(tool, stableFeatures),
  );

  return (
    <>
      <div
        ref={rootRef}
        data-slot="rich-text-editor"
        data-variant={variant}
        data-size={size}
        data-filled={!empty ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
        data-focused={focused ? "" : undefined}
        aria-busy={editor ? undefined : true}
        aria-disabled={disabled ? true : undefined}
        onFocus={() => {
          setScope(true);
          setFocused(true);
        }}
        onBlur={leave}
        className={cn(
          FIELD_BOX[variant],
          "ok-rte relative flex w-full min-w-0 flex-col overflow-hidden [--ok-rich-text-editor-edge:var(--border-strong,var(--border))]",
          fieldFocus("editor", variant, { focusRing, focusLine }),
          fill && "h-full",
          className,
        )}
      >
        {shown ? (
          <div
            data-slot="rich-text-editor-toolbar"
            // A band a step off the editor's fill, not a line; a bare editor has no box to band.
            className={cn("shrink-0", variant === "soft" && "bg-(--ok-fill-1)")}
            // A press on a tool must not take the focus from the text, or the selection it acts on
            // would blur. Keyboard use is unchanged: the focus stays on the tool.
            onMouseDownCapture={(event) => {
              if ((event.target as HTMLElement).closest("button, [role=menuitem], [role=button]")) {
                event.preventDefault();
              }
            }}
            onKeyDownCapture={(event) => {
              if (editor && escapesToText(event)) editor.commands.focus();
            }}
          >
            <Toolbar
              aria-label={text.toolbar}
              controller={controller}
              surface="bare"
              size={size}
              overflow="wrap"
              spacing={0.5}
              className="w-full max-w-full p-1"
            >
              <ToolbarItems items={items} host="fixed" {...common} />
            </Toolbar>
          </div>
        ) : null}
        <div
          data-slot="rich-text-editor-scroll"
          className={cn(
            "min-h-0 min-w-0 overflow-y-auto",
            TEXT[size],
            // A bare editor has no side padding: the text starts and ends at its edges.
            (variant === "soft" || focusRing) && PAD[size].area,
            CONTENT,
            fill && "flex-1",
          )}
          style={
            fill
              ? undefined
              : {
                  minHeight: length(minHeight) ?? "calc(var(--ok-textarea-min) * 2)",
                  maxHeight: length(maxHeight) ?? "calc(var(--ok-textarea-max) * 2)",
                }
          }
          // A click below the last line puts the caret there, as in a textarea.
          onMouseDown={(event) => {
            if (editor && editable && event.target === event.currentTarget) {
              event.preventDefault();
              editor.commands.focus("end");
            }
          }}
        >
          <div ref={mountRef} data-slot="rich-text-editor-content" className="min-h-full" />
          {!editor ? (
            <p
              className={cn(
                "pointer-events-none text-muted-foreground",
                (variant === "soft" || focusRing) && PAD[size].own,
              )}
              style={{ marginBlockStart: "-0.0625rem" }}
            >
              {placeholder ?? text.placeholder}
            </p>
          ) : null}
        </div>
        {showFooter ? (
          <div
            data-slot="rich-text-editor-footer"
            className={cn(
              "ok-text flex shrink-0 items-center justify-between gap-3 px-3 py-1.5 text-xs text-muted-foreground tabular-nums",
              variant === "soft" && "bg-(--ok-fill-1)",
            )}
          >
            <span>
              {text.words(counts.words)} · {text.characters(counts.characters)}
            </span>
            {maxLength !== undefined ? (
              <span className={cn(counts.characters >= maxLength && "text-destructive")}>
                {text.limit(counts.characters, maxLength)}
              </span>
            ) : null}
          </div>
        ) : null}
        {name || required ? (
          // The form's copy of the document. A text input rather than a hidden one, so `required` is
          // checked by the browser and a Field reads it; it takes no focus of its own.
          <input
            type="text"
            name={name}
            value={serialized}
            required={required}
            tabIndex={-1}
            aria-hidden="true"
            disabled={disabled}
            form={undefined}
            onChange={() => undefined}
            onFocus={() => editor?.commands.focus("end")}
            ref={(node) => assignRef((fieldProps as { ref?: unknown } | undefined)?.ref, node)}
            id={(fieldProps?.id as string | undefined) ?? undefined}
            className="pointer-events-none absolute size-px overflow-hidden border-0 p-0 opacity-0"
          />
        ) : null}
        {floatingItems.length > 0 ? (
          <FloatingLayer
            open={floatingShown}
            editor={editor}
            layerRef={floatingRef}
            anchorKey={`${state?.hasSelection}:${counts.characters}:${panel?.tool ?? ""}`}
            onEscape={() => editor?.commands.focus()}
          >
            <Toolbar
              aria-label={text.selectionToolbar}
              controller={floatingController}
              surface="bare"
              size={size}
              spacing={0.5}
              className="p-1"
            >
              <ToolbarItems items={floatingItems} host="floating" {...common} />
            </Toolbar>
          </FloatingLayer>
        ) : null}
        {editor && loadedEngine && editable && slashMenu && slashItems.length > 0 ? (
          <SlashMenu
            editor={editor}
            engine={loadedEngine}
            blocks={slashItems}
            label={text.slash.label}
          />
        ) : null}
        <span role="status" aria-live="polite" className="sr-only">
          {status}
        </span>
        {editor ? (
          <>
            {enabledTools.map((tool) => (
              <ToolShortcut
                key={tool}
                tool={tool}
                scope={scope}
                act={act}
                active={() => editable && panel === null}
              />
            ))}
            <ToolbarShortcut
              scope={scope}
              active={() => (shown || floatingShown) && panel === null}
              focus={() => (floatingShown ? floatingController.focus() : controller.focus())}
            />
          </>
        ) : null}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// Shortcuts.
// ---------------------------------------------------------------------------------------------

// One component for each tool, since a hook cannot be called in a loop. A key the editor itself
// handled (it prevents the default) never reaches here, so a shortcut is never run twice.
function ToolShortcut({
  tool,
  scope,
  act,
  active,
}: {
  tool: RichTextTool;
  scope: string;
  act: (tool: RichTextTool, argument?: string) => void;
  active: () => boolean;
}) {
  const messages = useMessages();
  useShortcut(TOOL_KEYS[tool] ?? null, () => act(tool), {
    scope,
    allowInInput: true,
    when: active,
    description: messages.richText.tools[tool],
  });
  return null;
}

function ToolbarShortcut({
  scope,
  active,
  focus,
}: {
  scope: string;
  active: () => boolean;
  focus: () => void;
}) {
  const messages = useMessages();
  useShortcut(TOOLBAR_KEYS, focus, {
    scope,
    allowInInput: true,
    when: active,
    description: messages.richText.toolbar,
  });
  return null;
}

// ---------------------------------------------------------------------------------------------
// The toolbar.
// ---------------------------------------------------------------------------------------------

type ToolViewProps = {
  tool: RichTextTool;
  state: EngineState | null;
  ready: boolean;
  act: (tool: RichTextTool, argument?: string) => void;
  panelOpen: boolean;
  onPanel: (open: boolean) => void;
  editor: Editor | null;
  engine: Engine | null;
  hasUpload: boolean;
  uploadImage: (file: File) => Promise<void>;
  announce: (message: string) => void;
  stableProtocols: readonly string[];
};

// Escape on a tool returns to the text, unless something it opened, a menu or a panel, is open: that
// one is closed first, by the key it already handles. A tooltip that is showing does not count.
function escapesToText(event: React.KeyboardEvent<HTMLElement>): boolean {
  if (event.key !== "Escape") return false;
  const target = event.target as HTMLElement;
  if (target.closest("[role=menu], [role=dialog], [role=listbox]")) return false;
  return !event.currentTarget.querySelector("[aria-expanded=true]");
}

type ToolbarCommon = Omit<ToolViewProps, "tool" | "panelOpen" | "onPanel"> & {
  panel: { tool: "link" | "image"; host: Host } | null;
  setPanel: (panel: { tool: "link" | "image"; host: Host } | null) => void;
};

// The tools of one toolbar, the fixed one or the one over the selection.
function ToolbarItems({
  items,
  host,
  panel,
  setPanel,
  ...rest
}: ToolbarCommon & { items: readonly RichTextToolbarItem[]; host: Host }) {
  return (
    <>
      {items.map((item, index) =>
        item === "|" ? (
          <ToolbarSeparator key={`s${index}`} />
        ) : (
          <ToolView
            key={item}
            tool={item}
            panelOpen={panel?.tool === item && panel.host === host}
            onPanel={(open) => setPanel(open ? { tool: item as "link" | "image", host } : null)}
            {...rest}
          />
        ),
      )}
    </>
  );
}

// The surface of the toolbar over a selection. It is a popover of the page's top layer, so it is
// never cut by the edge of the editor or by a dialog, and it sits above the selection, or below it
// where there is no room, kept inside the editor's width. It is drawn where the text is, so a press
// on a tool keeps the selection.
function FloatingLayer({
  open,
  editor,
  layerRef,
  anchorKey,
  onEscape,
  children,
}: {
  open: boolean;
  editor: Editor | null;
  layerRef: React.RefObject<HTMLDivElement | null>;
  anchorKey: string;
  onEscape: () => void;
  children: React.ReactNode;
}) {
  const place = React.useCallback(() => {
    const layer = layerRef.current;
    if (!layer || !editor || editor.isDestroyed) return;
    const { from, to, empty } = editor.state.selection;
    const range = !empty ? window.getSelection()?.getRangeAt(0)?.getBoundingClientRect() : null;
    const start = editor.view.coordsAtPos(from);
    const end = editor.view.coordsAtPos(to);
    const box =
      range && (range.width > 0 || range.height > 0)
        ? { start: range.left, end: range.right, top: range.top, bottom: range.bottom }
        : {
            start: Math.min(start.left, end.left),
            end: Math.max(start.right, end.right),
            top: Math.min(start.top, end.top),
            bottom: Math.max(start.bottom, end.bottom),
          };
    const frame = (
      editor.view.dom.closest("[data-slot=rich-text-editor]") ?? editor.view.dom
    ).getBoundingClientRect();
    const width = layer.offsetWidth;
    const height = layer.offsetHeight;
    const gap = 8;
    const above = box.top - height - gap;
    const below = above < 4;
    const top = below ? box.bottom + gap : above;
    const room = document.documentElement.clientWidth;
    const least = Math.max(frame.left, 4);
    const most = Math.max(least, Math.min(frame.right, room - 4) - width);
    const centre = (box.start + box.end) / 2 - width / 2;
    const across = Math.min(Math.max(centre, least), most);
    // The layer sits at the corner the page's direction starts from, then is moved to its place.
    const base = getComputedStyle(layer).direction === "rtl" ? room - width : 0;
    layer.style.transform = `translate(${across - base}px, ${top}px)`;
    layer.dataset.side = below ? "bottom" : "top";
  }, [editor, layerRef]);

  React.useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const showing = layer.matches(":popover-open");
    if (open && !showing) layer.showPopover();
    else if (!open && showing) layer.hidePopover();
    if (open) place();
  }, [open, anchorKey, place, layerRef]);

  React.useEffect(() => {
    if (!open) return;
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);

  return (
    <div
      ref={layerRef}
      popover="manual"
      data-slot="rich-text-editor-floating"
      className={cn(
        "ok-popup ok-text ok-edge-contrast inset-auto start-0 top-0 m-0 w-max max-w-screen overflow-visible rounded-(--ok-radius-surface) bg-(--ok-surface-float) p-0 text-popover-foreground shadow-lg",
        "opacity-0 transition-opacity duration-(--ok-dur-hover) [&:popover-open]:opacity-100 starting:[&:popover-open]:opacity-0",
      )}
      // A press on a tool must not take the focus from the text, or the selection would blur.
      onMouseDownCapture={(event) => {
        if ((event.target as HTMLElement).closest("button, [role=menuitem], [role=button]")) {
          event.preventDefault();
        }
      }}
      onKeyDownCapture={(event) => {
        if (escapesToText(event)) onEscape();
      }}
    >
      {children}
    </div>
  );
}

const SLASH_ICONS: Record<SlashBlock, IconData> = {
  paragraph: ParagraphIcon,
  heading1: Heading1Icon,
  heading2: Heading2Icon,
  heading3: Heading3Icon,
  bulletList: ListIcon,
  orderedList: ListOrderedIcon,
  taskList: ListCheckIcon,
  blockquote: QuoteIcon,
  codeBlock: CodeSquareIcon,
  horizontalRule: MinusIcon,
  table: TableIcon,
};

// The menu that opens on `/` at the start of a line or after a space. It is the UI SDK Trigger Menu
// reading the editor through an adapter, so the keys, the listbox and what a screen reader hears
// are its own: type to narrow, arrows to move, Enter or Tab to choose, Escape to close.
function SlashMenu({
  editor,
  engine,
  blocks,
  label,
}: {
  editor: Editor;
  engine: Engine;
  blocks: readonly SlashBlock[];
  label: string;
}) {
  const text = useMessages().richText;
  const adapter = React.useMemo(() => engine.createAdapter(editor), [engine, editor]);
  const names: Record<SlashBlock, string> = {
    paragraph: text.blocks.paragraph,
    heading1: text.blocks.heading1,
    heading2: text.blocks.heading2,
    heading3: text.blocks.heading3,
    bulletList: text.tools.bulletList,
    orderedList: text.tools.orderedList,
    taskList: text.tools.taskList,
    blockquote: text.tools.blockquote,
    codeBlock: text.tools.codeBlock,
    horizontalRule: text.tools.horizontalRule,
    table: text.tools.table,
  };
  const items: TriggerMenuData<string> = blocks.map((block) => ({
    value: block,
    label: names[block],
    icon: SLASH_ICONS[block],
    ...(SLASH_MARKS[block] ? { hint: SLASH_MARKS[block] } : {}),
  }));
  return (
    <TriggerMenu
      editor={adapter}
      triggers={[{ char: "/", boundary: "word", items }]}
      onSelect={(value, details) => {
        // The trigger and what was typed after it are removed, then the block is made in its place.
        details.preventDefault();
        editor
          .chain()
          .focus()
          .deleteRange({ from: details.match.start, to: details.match.end })
          .run();
        const block = value as SlashBlock;
        if (block === "table") engine.runTable(editor, "insert");
        else if (
          block === "paragraph" ||
          block === "heading1" ||
          block === "heading2" ||
          block === "heading3"
        ) {
          engine.runTool(editor, "block", block);
        } else engine.runTool(editor, block);
      }}
    >
      <></>
      <TriggerMenuContent aria-label={label} />
    </TriggerMenu>
  );
}

function Tip({
  tool,
  label,
  render,
  children,
}: {
  tool?: RichTextTool;
  label: string;
  render: React.ReactElement;
  children?: React.ReactNode;
}) {
  const keys = tool ? TOOL_KEYS[tool]?.split(" ")[0] : undefined;
  return (
    <Tooltip type="label" {...(keys ? { shortcut: keys } : {})}>
      <TooltipTrigger render={render}>{children}</TooltipTrigger>
      <TooltipContent>
        {label}
        {keys ? <TooltipShortcut /> : null}
      </TooltipContent>
    </Tooltip>
  );
}

function ToolIconView({ tool }: { tool: RichTextTool }) {
  return <Icon icon={ICONS[tool]} />;
}

function ToolView(props: ToolViewProps) {
  const { tool, state, ready, act } = props;
  const text = useMessages().richText;
  const label = text.tools[tool];
  const off = !ready;

  if (TOGGLES.includes(tool)) {
    return (
      <Tip
        tool={tool}
        label={label}
        render={
          <ToolbarToggle
            aria-label={label}
            pressed={state?.active[tool] === true}
            onPressedChange={() => act(tool)}
            disabled={off}
          />
        }
      >
        <ToolIconView tool={tool} />
      </Tip>
    );
  }

  switch (tool) {
    case "undo":
    case "redo":
      return (
        <Tip
          tool={tool}
          label={label}
          render={
            <ToolbarButton
              icon
              aria-label={label}
              disabled={off || !(tool === "undo" ? state?.canUndo : state?.canRedo)}
              onClick={() => act(tool)}
            />
          }
        >
          <ToolIconView tool={tool} />
        </Tip>
      );
    case "indent":
    case "outdent":
      return (
        <Tip
          label={label}
          render={
            <ToolbarButton
              icon
              aria-label={label}
              disabled={off || !(tool === "indent" ? state?.canIndent : state?.canOutdent)}
              onClick={() => act(tool)}
            />
          }
        >
          <ToolIconView tool={tool} />
        </Tip>
      );
    case "horizontalRule":
    case "clear":
      return (
        <Tip
          label={label}
          render={
            <ToolbarButton icon aria-label={label} disabled={off} onClick={() => act(tool)} />
          }
        >
          <ToolIconView tool={tool} />
        </Tip>
      );
    case "block":
      return (
        <Menu>
          <ToolbarButton
            render={<MenuTrigger />}
            // The name starts with what the button shows, so it can be asked for by that.
            aria-label={`${text.blocks[state?.block ?? "paragraph"]}, ${label}`}
            disabled={off}
            className="min-w-28 justify-between gap-2"
          >
            <span className="truncate">{text.blocks[state?.block ?? "paragraph"]}</span>
            <Icon icon={ChevronDownIcon} size={16} />
          </ToolbarButton>
          <MenuContent>
            <MenuRadioGroup
              value={state?.block ?? "paragraph"}
              onValueChange={(next) => {
                act("block", next);
                props.editor?.commands.focus();
              }}
            >
              {BLOCKS.map((block) => (
                <MenuRadioItem key={block} value={block}>
                  {text.blocks[block]}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
      );
    case "align":
      return (
        <Menu>
          <ToolbarButton render={<MenuTrigger />} icon aria-label={label} disabled={off}>
            <Icon icon={ALIGN_ICONS[state?.align ?? "start"]} />
          </ToolbarButton>
          <MenuContent>
            <MenuRadioGroup
              value={state?.align ?? "start"}
              onValueChange={(next) => {
                act("align", next);
                props.editor?.commands.focus();
              }}
            >
              {(["start", "center", "end", "justify"] as const).map((align) => (
                <MenuRadioItem key={align} value={align}>
                  {text.alignments[align]}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
      );
    case "direction":
      return (
        <>
          {(["ltr", "rtl"] as const).map((dir) => (
            <Tip
              key={dir}
              {...(dir === "rtl" ? { tool: "direction" as const } : {})}
              label={text.directions[dir]}
              render={
                <ToolbarToggle
                  aria-label={text.directions[dir]}
                  pressed={state?.dir === dir}
                  onPressedChange={() => act("direction", state?.dir === dir ? "auto" : dir)}
                  disabled={off}
                />
              }
            >
              <Icon
                icon={dir === "ltr" ? TextDirectionLtrIcon : TextDirectionRtlIcon}
                flip="never"
              />
            </Tip>
          ))}
        </>
      );
    case "table":
      return (
        <Menu>
          <ToolbarButton render={<MenuTrigger />} icon aria-label={label} disabled={off}>
            <Icon icon={TableIcon} />
          </ToolbarButton>
          <MenuContent>
            {TABLE_ACTIONS.map((action) => (
              <React.Fragment key={action}>
                {action === "rowAfter" ? <MenuSeparator /> : null}
                <MenuItem
                  value={action}
                  disabled={action !== "insert" && !state?.inTable}
                  onClick={() => {
                    if (props.editor && props.engine) props.engine.runTable(props.editor, action);
                  }}
                >
                  {text.table[action]}
                </MenuItem>
              </React.Fragment>
            ))}
          </MenuContent>
        </Menu>
      );
    case "link":
      return <LinkTool {...props} label={label} off={off} />;
    case "image":
      return <ImageTool {...props} label={label} off={off} />;
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------------------------
// The link and picture panels.
// ---------------------------------------------------------------------------------------------

function LinkTool({
  state,
  editor,
  engine,
  panelOpen,
  onPanel,
  announce,
  stableProtocols,
  label,
  off,
}: ToolViewProps & { label: string; off: boolean }) {
  const text = useMessages().richText;
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
  const [href, setHref] = React.useState("");
  const [shownText, setShownText] = React.useState("");
  const [problem, setProblem] = React.useState<"empty" | "invalid" | "protocol" | null>(null);
  const linked = state?.link != null;
  const collapsed = editor?.state.selection.empty ?? true;

  // The panel starts with what the selection already says. Only when it opens: typing must not
  // reset it, so the change is made while the open flag changes, not in an effect.
  const [wasOpen, setWasOpen] = React.useState(false);
  if (panelOpen !== wasOpen) {
    setWasOpen(panelOpen);
    if (panelOpen && editor && engine) {
      setHref(state?.link ?? "");
      setShownText(engine.selectedText(editor));
      setProblem(null);
    }
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editor || !engine) return;
    const checked = resolveHref(href, stableProtocols);
    if (!("href" in checked)) {
      setProblem(checked.problem);
      return;
    }
    engine.setLink(editor, { href: checked.href, text: collapsed || linked ? shownText : "" });
    onPanel(false);
    announce(text.link.added);
  };

  return (
    <Popover open={panelOpen} onOpenChange={onPanel}>
      <Tip
        tool="link"
        label={label}
        render={
          <ToolbarToggle
            ref={setAnchor}
            aria-label={label}
            pressed={linked}
            onPressedChange={() => onPanel(!panelOpen)}
            disabled={off}
          />
        }
      >
        <ToolIconView tool="link" />
      </Tip>
      <PopoverContent
        anchor={anchor ?? undefined}
        className="w-80"
        finalFocus={() => editor?.view.dom ?? null}
      >
        <PopoverTitle className="sr-only">{text.link.title}</PopoverTitle>
        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {text.link.address}
            <Input
              value={href}
              onChange={(event) => {
                setHref(event.target.value);
                setProblem(null);
              }}
              placeholder={text.link.placeholder}
              aria-invalid={problem ? true : undefined}
              aria-describedby={problem ? "rte-link-problem" : undefined}
              autoComplete="off"
              inputMode="url"
              alwaysLeft
              fullWidth
            />
          </label>
          {collapsed || linked ? (
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              {text.link.text}
              <Input
                value={shownText}
                onChange={(event) => setShownText(event.target.value)}
                fullWidth
              />
            </label>
          ) : null}
          {problem ? (
            <p id="rte-link-problem" role="alert" className="text-sm text-destructive">
              {text.link.problems[problem]}
            </p>
          ) : null}
          <div className="flex items-center justify-between gap-2">
            {linked ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (editor && engine) engine.removeLink(editor);
                  onPanel(false);
                  announce(text.link.removed);
                }}
              >
                {text.link.remove}
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" size="sm">
              {text.link.apply}
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

function ImageTool({
  editor,
  engine,
  panelOpen,
  onPanel,
  announce,
  hasUpload,
  uploadImage,
  label,
  off,
}: ToolViewProps & { label: string; off: boolean }) {
  const text = useMessages().richText;
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
  const [src, setSrc] = React.useState("");
  const [alt, setAlt] = React.useState("");
  const [problem, setProblem] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const picker = React.useRef<HTMLInputElement>(null);

  const [wasOpen, setWasOpen] = React.useState(false);
  if (panelOpen !== wasOpen) {
    setWasOpen(panelOpen);
    if (panelOpen) {
      setSrc("");
      setAlt("");
      setProblem(false);
    }
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editor || !engine) return;
    if (engine.insertImage(editor, src.trim(), alt)) {
      onPanel(false);
      announce(text.image.added);
    } else setProblem(true);
  };

  return (
    <Popover open={panelOpen} onOpenChange={onPanel}>
      <Tip
        label={label}
        render={
          <ToolbarButton
            ref={setAnchor}
            icon
            aria-label={label}
            disabled={off}
            onClick={() => onPanel(!panelOpen)}
          />
        }
      >
        <ToolIconView tool="image" />
      </Tip>
      <PopoverContent
        anchor={anchor ?? undefined}
        className="w-80"
        finalFocus={() => editor?.view.dom ?? null}
      >
        <PopoverTitle className="sr-only">{text.image.title}</PopoverTitle>
        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {text.image.address}
            <Input
              value={src}
              onChange={(event) => {
                setSrc(event.target.value);
                setProblem(false);
              }}
              placeholder="https://"
              aria-invalid={problem ? true : undefined}
              aria-describedby={problem ? "rte-image-problem" : undefined}
              autoComplete="off"
              inputMode="url"
              alwaysLeft
              fullWidth
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {text.image.alt}
            <Input value={alt} onChange={(event) => setAlt(event.target.value)} fullWidth />
          </label>
          {problem ? (
            <p id="rte-image-problem" role="alert" className="text-sm text-destructive">
              {text.image.invalid}
            </p>
          ) : null}
          <div className="flex items-center justify-between gap-2">
            {hasUpload ? (
              <>
                <input
                  ref={picker}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    setBusy(true);
                    await uploadImage(file);
                    setBusy(false);
                    onPanel(false);
                  }}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  onClick={() => picker.current?.click()}
                >
                  <Icon icon={UploadIcon} data-icon="inline-start" />
                  {busy ? text.image.uploading : text.image.upload}
                </Button>
              </>
            ) : (
              <span />
            )}
            <Button type="submit" size="sm">
              {text.image.insert}
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export { RichTextEditor };
export type {
  RichTextAlign,
  RichTextDirection,
  RichTextEditorHandle,
  RichTextEditorProps,
  RichTextFeature,
  RichTextFormat,
  RichTextJSON,
  RichTextTool,
  RichTextToolbarItem,
  RichTextValue,
};
