// SPDX-License-Identifier: Apache-2.0
"use client";

import { ArrowLeft01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Command as CommandPrimitive,
  CommandEmpty as CommandEmptyPrimitive,
  CommandGroup as CommandGroupPrimitive,
  CommandGroupLabel as CommandGroupLabelPrimitive,
  CommandInput as CommandInputPrimitive,
  CommandItem as CommandItemPrimitive,
  CommandItemIcon as CommandItemIconPrimitive,
  CommandItemText as CommandItemTextPrimitive,
  CommandList as CommandListPrimitive,
  CommandPage as CommandPagePrimitive,
  CommandSeparator as CommandSeparatorPrimitive,
  CommandShortcut as CommandShortcutPrimitive,
  CommandStatus as CommandStatusPrimitive,
  createCommandController,
  type CommandController,
  type CommandData,
  type CommandDataGroup,
  type CommandDataItem,
  type CommandProps as CommandPrimitiveProps,
  type ListAnnouncement,
  type ListSeparator,
  type MatchSegment,
} from "@ui-sdk/react/command";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import * as React from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/okui/dialog";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { GROUP_FOCUS } from "@/lib/okui/control";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------------------------
// Searching. UI SDK folds case and Latin accents, and nothing else: Arabic diacritics, the
// hamza forms, the final ta marbuta and alef maqsura all count as different letters, so a person
// who types "احمد" never finds "أحمد". `commandFilter` folds those too, and gives the SDK's
// ranking (an exact label, then its start, a word's start, the text inside it, then the letters
// in order). It is the default `filter` of a Command; "fuzzy", "contains", "startsWith", `false`
// and your own function still work.
// ---------------------------------------------------------------------------------------------

// Marks that carry no letter: Latin accents, Arabic vowel signs and Quranic marks, superscript
// alef, and the tatweel that stretches a word.
const MARKS = /[̀-ͯؐ-ًؚ-ٰٟۖ-ۜ۟-۪ۨ-ۭـ]/g;

// Letters that are one letter for a search: the forms of alef, alef maqsura and yeh, ta marbuta
// and heh, and the Persian and Urdu letters that look like Arabic ones.
const LETTERS: Record<string, string> = {
  ٱ: "ا",
  ى: "ي",
  ی: "ي",
  ے: "ي",
  ة: "ه",
  ہ: "ه",
  ھ: "ه",
  ۀ: "ه",
  ک: "ك",
  گ: "گ",
};

const DIGITS = /[٠-٩۰-۹]/;

function foldChar(char: string): string {
  let folded = char.normalize("NFKD").replace(MARKS, "").toLowerCase();
  if (folded.length === 1) {
    const code = folded.charCodeAt(0);
    if (LETTERS[folded]) {
      folded = LETTERS[folded]!;
    } else if (DIGITS.test(folded)) {
      folded = String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
    }
  }
  return folded;
}

type Folded = {
  /** The text folded for matching. */
  text: string;
  /** For each unit of `text`, where in the original it starts. */
  starts: number[];
  /** The length of the original, so a range can end after the last unit. */
  length: number;
};

const cache = new Map<string, Folded>();

// The text folded one character at a time, with where each folded unit came from: a diacritic
// folds to nothing, and one character can fold to several, so a match in the folded text is
// mapped back to a range of the original, which is what gets marked.
function fold(source: string): Folded {
  const hit = cache.get(source);
  if (hit) return hit;
  let text = "";
  const starts: number[] = [];
  let offset = 0;
  for (const char of source) {
    const folded = foldChar(char);
    for (let index = 0; index < folded.length; index++) {
      starts.push(offset);
    }
    text += folded;
    offset += char.length;
  }
  const result = { text, starts, length: source.length };
  if (cache.size > 5000) cache.clear();
  cache.set(source, result);
  return result;
}

type Range = { start: number; end: number };

const WORD_BREAK = /[\s\-_./:,;()[\]{}"'«»،؛؟]/;

// Where in the folded text the folded query is, as the SDK's filters decide it: the whole query
// where it appears, else its letters in order. Returns the folded indexes it covers.
function locate(haystack: string, needle: string): { at: number[]; tier: number } | null {
  if (!needle) return { at: [], tier: 5 };
  const whole = haystack.indexOf(needle);
  if (whole !== -1) {
    const tier =
      haystack === needle
        ? 5
        : whole === 0
          ? 4
          : WORD_BREAK.test(haystack[whole - 1] ?? "")
            ? 3
            : 2;
    return { at: Array.from({ length: needle.length }, (_, i) => whole + i), tier };
  }
  const at: number[] = [];
  let from = 0;
  for (const letter of needle) {
    if (/\s/.test(letter)) continue;
    const found = haystack.indexOf(letter, from);
    if (found === -1) return null;
    at.push(found);
    from = found + 1;
  }
  return at.length ? { at, tier: 1 } : null;
}

const TIER_SCORE = [0, 10, 40, 60, 80, 100];

/**
 * The default filter of a Command. It matches the way UI SDK's `"fuzzy"` does, ignoring case and
 * accents, and also ignores Arabic diacritics and tatweel, treats every form of alef and hamza as
 * one letter, and treats ta marbuta and heh, alef maqsura and yeh, and Arabic, Persian and
 * Western digits as the same. A command's keywords are searched as well, a little below its label.
 * It returns a score, so data commands come out best match first.
 */
export function commandFilter(item: { label: string; keywords?: string[] }, query: string): number {
  const needle = fold(query.trim()).text;
  if (!needle) return 1;
  let best = 0;
  const label = locate(fold(item.label).text, needle);
  if (label)
    best =
      TIER_SCORE[label.tier]! +
      (label.tier === 1 ? 10 * (needle.length / (label.at.at(-1)! - label.at[0]! + 1)) : 0);
  for (const keyword of item.keywords ?? []) {
    const hit = locate(fold(keyword).text, needle);
    if (hit) best = Math.max(best, TIER_SCORE[hit.tier]! * 0.5);
  }
  return best;
}

/**
 * The parts of `text` that `query` matched, as `commandFilter` reads them, in order and joined
 * into the whole text, for marking them. Empty `match`es when nothing matched.
 */
export function matchCommandText(text: string, query: string): MatchSegment[] {
  const folded = fold(text);
  const hit = locate(folded.text, fold(query.trim()).text);
  if (!hit || hit.at.length === 0) return [{ text, match: false }];
  const ranges: Range[] = [];
  for (const index of hit.at) {
    const start = folded.starts[index]!;
    const end = folded.starts[index + 1] ?? folded.length;
    const last = ranges.at(-1);
    if (last && start <= last.end) last.end = Math.max(last.end, end);
    else ranges.push({ start, end });
  }
  const segments: MatchSegment[] = [];
  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor)
      segments.push({ text: text.slice(cursor, range.start), match: false });
    segments.push({ text: text.slice(range.start, range.end), match: true });
    cursor = range.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), match: false });
  return segments;
}

// ---------------------------------------------------------------------------------------------
// The component.
// ---------------------------------------------------------------------------------------------

/** One command as data. `icon` and `destructive` are OKUI's, drawn by `CommandItems`. */
type CommandEntry = Omit<CommandDataItem, "items"> & {
  icon?: IconSvgElement;
  destructive?: boolean;
  /** Commands on a page of their own. Choosing this command opens the page. */
  items?: CommandListData;
};
type CommandEntryGroup = Omit<CommandDataGroup, "items"> & { items: CommandListData };
/** The commands of a Command as data: commands, plain strings, groups and separators. */
type CommandListData = (CommandEntry | CommandEntryGroup | ListSeparator | string)[];

type Filter = CommandPrimitiveProps["filter"];

type CommandState = {
  query: string;
  pages: string[];
  controller: CommandController;
  items: CommandListData | undefined;
  loading: boolean;
  embedded: boolean;
};

const CommandContext = React.createContext<CommandState | null>(null);

function useCommandState(): CommandState {
  const state = React.useContext(CommandContext);
  if (!state) throw new Error("A part of Command must sit inside a Command.");
  return state;
}

// A Command in a CommandDialog has no box of its own: the dialog's panel is the surface.
const EmbeddedContext = React.createContext(false);

// The box. Its radius is the surface's, and the radius of a row inside is that minus the padding
// of the list, the nested radius. The edge is the strong border, as on a field.
const SURFACE = [
  "group/command ok-text flex w-full min-w-0 flex-col overflow-hidden text-popover-foreground outline-transparent",
  "[--ok-command-radius:var(--ok-radius-surface)] [--ok-command-pad:0.25rem] [--ok-command-inset:2.125rem] [--ok-command-gutter:calc(var(--ok-command-pad)+0.625rem)] [--ok-command-list-height:18rem]",
  "[--ok-edge:var(--border-strong,var(--border))]",
  "rounded-(--ok-command-radius) border border-(--ok-edge) bg-popover",
  "transition-[border-color,background-color,outline-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "data-[loading]:cursor-progress",
].join(" ");

// Which look it has, as the other fields do: the edge, a fill with no edge, or no box.
const VARIANT: Record<FieldVariant, string> = {
  outline: "",
  soft: "border-transparent bg-foreground/8",
  bare: "border-transparent bg-transparent",
};

const EMBEDDED =
  "border-0 bg-transparent [--ok-command-radius:var(--ok-radius-surface-lg)] group-data-[presentation=sheet]/dialog:[--ok-command-list-height:min(28rem,55dvh)] [--ok-command-list-height:min(24rem,60dvh)]";

type CommandProps = Omit<
  CommandPrimitiveProps,
  "className" | "filter" | "items" | "emptyItems" | "children"
> & {
  className?: string;
  children?: React.ReactNode;
  /** The commands as data. A `CommandList` with nothing in it draws them. */
  items?: CommandListData;
  /** Commands shown instead of `items` while the search is empty, such as recent ones. */
  emptyItems?: CommandListData;
  /**
   * How typing narrows the list. The default, `commandFilter`, ignores case, accents and Arabic
   * diacritics and folds the letters Arabic spells more than one way. `"fuzzy"`, `"contains"`,
   * `"startsWith"`, a function that returns a score or a boolean, or `false` for results a server
   * already filtered.
   */
  filter?: Filter;
  /** How it looks: `outline` (default), `soft` with a fill and no edge, or `bare` with no box. */
  variant?: FieldVariant;
  /** Shows the soft focus halo while the search has the keyboard focus. Off by default. */
  focusRing?: boolean;
};

/**
 * A search field over an always-open list of commands: typing narrows the list and highlights the
 * best match, the arrow keys, Home and End move the highlight while focus stays in the field, and
 * Enter runs it. Put a `CommandInput`, a `CommandEmpty` and a `CommandList` in it, or give it
 * `items`. `onAction` hears the `value` of each command that runs. A `CommandDialog` shows one as a
 * command palette.
 */
function Command({
  className,
  variant: ownVariant,
  focusRing: ownRing,
  filter = commandFilter,
  items,
  emptyItems,
  controller,
  query,
  defaultQuery,
  onQueryChange,
  pages,
  defaultPages,
  onPagesChange,
  status,
  announcement,
  pendingAnnouncement,
  children,
  ...props
}: CommandProps) {
  const messages = useMessages();
  const embedded = React.useContext(EmbeddedContext);
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const [own] = React.useState(() => createCommandController());
  const active = controller ?? own;
  // What the parts below read: the search text for marking matches, and the stack of pages for
  // the breadcrumb. Both are also the SDK's to control, so they follow it and its callbacks.
  const [typed, setTyped] = React.useState(defaultQuery ?? "");
  const [opened, setOpened] = React.useState(defaultPages ?? []);
  const said = React.useCallback(
    (change: ListAnnouncement) =>
      "loading" in change && change.loading
        ? messages.loading
        : "count" in change && change.count === 0
          ? messages.noResults
          : "count" in change
            ? messages.resultsCount.replace("{n}", String(change.count))
            : null,
    [messages],
  );
  const state = React.useMemo<CommandState>(
    () => ({
      query: query ?? typed,
      pages: pages ?? opened,
      controller: active,
      items,
      loading: status === "loading",
      embedded,
    }),
    [query, typed, pages, opened, active, items, status, embedded],
  );
  return (
    <CommandContext.Provider value={state}>
      <CommandPrimitive
        data-variant={variant}
        data-embedded={embedded ? "" : undefined}
        controller={active}
        query={query}
        defaultQuery={defaultQuery}
        onQueryChange={(next, details) => {
          setTyped(next);
          onQueryChange?.(next, details);
        }}
        pages={pages}
        defaultPages={defaultPages}
        onPagesChange={(next, details) => {
          setOpened(next);
          onPagesChange?.(next, details);
        }}
        status={status}
        items={items as CommandData | undefined}
        emptyItems={emptyItems as CommandData | undefined}
        filter={filter}
        announcement={announcement ?? said}
        pendingAnnouncement={pendingAnnouncement ?? messages.commandPending}
        {...props}
        className={cn(
          SURFACE,
          embedded
            ? EMBEDDED
            : [VARIANT[variant], GROUP_FOCUS[variant][focusRing ? "ring" : "quiet"]],
          className,
        )}
      >
        {/* A Command given `items` and nothing else is the whole palette. */}
        {children ??
          (items ? (
            <>
              <CommandInput />
              <CommandEmpty />
              <CommandList />
            </>
          ) : null)}
        {items ? <OwnList>{[<CommandListPrimitive key="list" />]}</OwnList> : null}
      </CommandPrimitive>
    </CommandContext.Provider>
  );
}

// UI SDK draws a list of its own, unstyled, for a Command given `items` unless it finds its own
// CommandList among the children, and it finds only that element, not one that wraps it, which a
// CommandList of ours does. This names the element without drawing it, so the server's HTML has
// one list: the one we draw.
function OwnList({ children }: { children?: React.ReactNode }) {
  void children;
  return null;
}

type CommandInputProps = Omit<React.ComponentProps<typeof CommandInputPrimitive>, "className"> & {
  /** The class of the field itself. The row around it is drawn for you. */
  className?: string;
  /** The icon before the field, a search glass by default. `false` leaves it out. */
  icon?: IconSvgElement | false;
};

/**
 * The search field, in a row with a search icon and, while results load, a spinner. It is a
 * combobox that keeps focus while the arrow keys move the highlight, and it is named by
 * `aria-label` ("Search commands" in the page's language unless you give one). Backspace in an
 * empty field goes back a page, and Escape clears it, then goes back.
 */
function CommandInput({ className, icon, placeholder, ...props }: CommandInputProps) {
  const messages = useMessages();
  const { loading } = useCommandState();
  const named = props["aria-label"] ?? props["aria-labelledby"];
  return (
    <div
      data-slot="command-input-row"
      className="flex h-11 shrink-0 items-center gap-2 border-b border-border px-(--ok-command-gutter) text-muted-foreground group-data-[presentation=sheet]/dialog:h-12"
    >
      {icon === false ? null : (
        <Icon icon={icon ?? Search01Icon} size={16} className="shrink-0" aria-hidden="true" />
      )}
      <CommandInputPrimitive
        placeholder={placeholder ?? messages.commandPlaceholder}
        {...props}
        aria-label={named ? props["aria-label"] : messages.commandSearch}
        className={cn(
          "ok-text h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none pointer-coarse:text-base",
          className,
        )}
      />
      {loading ? <Loader size="sm" aria-hidden="true" className="shrink-0" /> : null}
    </div>
  );
}

type CommandListProps = Omit<React.ComponentProps<typeof CommandListPrimitive>, "className"> & {
  className?: string;
};

/**
 * The listbox, always shown, and the part that scrolls: it holds `--ok-command-list-height` (18rem)
 * and scrolls the highlighted command into view. Without children it draws the Command's `items`,
 * ranked as the user types. A function receives its state, whose `items` are the visible data
 * commands, for a list you lay out yourself.
 */
function CommandList({
  className,
  children,
  onPointerDown,
  onMouseDown,
  onClick,
  ...props
}: CommandListProps) {
  const { items, controller } = useCommandState();
  const mouse = React.useRef(false);
  const body = (children ??
    (items
      ? (state: { items: CommandData }) => <CommandItems items={state.items as CommandListData} />
      : undefined)) as React.ComponentProps<typeof CommandListPrimitive>["children"];
  return (
    <CommandListPrimitive
      {...props}
      // The field keeps the keyboard focus while a command is pressed: a press on a row must not
      // take it, and once it has run the field has it back (a touch screen is skipped, where
      // that would raise the keyboard). A press on the list's own scroll bar is not a row.
      onPointerDown={(event) => {
        mouse.current = event.pointerType !== "touch";
        onPointerDown?.(event);
      }}
      onMouseDown={(event) => {
        if (event.target !== event.currentTarget) event.preventDefault();
        onMouseDown?.(event);
      }}
      onClick={(event) => {
        onClick?.(event);
        if (mouse.current && event.target !== event.currentTarget) controller.focus();
        mouse.current = false;
      }}
      className={cn(
        "group/command-list min-h-0 max-h-(--ok-command-list-height) scroll-py-(--ok-command-pad) overflow-x-hidden overflow-y-auto overscroll-contain p-(--ok-command-pad) outline-none",
        className,
      )}
    >
      {body}
    </CommandListPrimitive>
  );
}

type CommandEmptyProps = Omit<React.ComponentProps<typeof CommandEmptyPrimitive>, "className"> & {
  className?: string;
};

/**
 * What shows while no command matches, and what screen readers hear when it appears. Without
 * children it says "No results", or "Loading" while results are on their way. Place it outside
 * the list.
 */
function CommandEmpty({ className, children, ...props }: CommandEmptyProps) {
  const messages = useMessages();
  return (
    <CommandEmptyPrimitive
      {...props}
      className={cn("px-3 py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
    >
      {children ??
        ((state: { empty: boolean; loading: boolean }) =>
          state.empty ? (state.loading ? messages.loading : messages.noResults) : null)}
    </CommandEmptyPrimitive>
  );
}

type CommandStatusProps = Omit<React.ComponentProps<typeof CommandStatusPrimitive>, "className"> & {
  className?: string;
};

/**
 * A polite line for loading, failure and the number of results, which screen readers hear as it
 * changes. Without children it says "Loading", the error, or "{n} results". With one, the
 * Command's `announcement` is not used.
 */
function CommandStatus({ className, children, ...props }: CommandStatusProps) {
  const messages = useMessages();
  return (
    <CommandStatusPrimitive
      {...props}
      className={cn(
        "flex items-center gap-2 px-(--ok-command-gutter) py-1.5 text-xs text-muted-foreground empty:hidden",
        className,
      )}
    >
      {children ??
        ((state: { status: string; loading: boolean; count: number }) =>
          state.loading
            ? messages.loading
            : state.status === "error"
              ? messages.commandError
              : messages.resultsCount.replace("{n}", String(state.count)))}
    </CommandStatusPrimitive>
  );
}

/** A group of commands, hidden while none of them shows. Name it with a `CommandGroupLabel`. */
function CommandGroup(props: React.ComponentProps<typeof CommandGroupPrimitive>) {
  return <CommandGroupPrimitive {...props} />;
}

/** A group's heading. It names the group, and the arrow keys skip it. */
function CommandGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof CommandGroupLabelPrimitive>) {
  return (
    <CommandGroupLabelPrimitive
      {...props}
      className={cn(
        "ok-text px-2.5 py-1.5 text-xs font-medium text-muted-foreground",
        className as string,
      )}
    />
  );
}

/** A line between groups. Composed separators hide while the list is filtered. */
function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandSeparatorPrimitive>) {
  return (
    <CommandSeparatorPrimitive
      {...props}
      className={cn("-mx-(--ok-command-pad) my-1 h-px bg-border", className as string)}
    />
  );
}

// A row. The highlighted one is filled and a disabled one dims. Its corner is the box's minus the
// list's padding. A row with no icon lines up with the ones that have one, once the list has any.
const ROW = [
  "relative flex min-h-9 cursor-default items-center gap-2 rounded-[calc(var(--ok-command-radius)-var(--ok-command-pad))] px-2.5 py-1.5 text-start text-sm outline-none select-none",
  "group-data-[presentation=sheet]/dialog:min-h-11",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground group-data-[variant=soft]/command:data-highlighted:bg-foreground/10 group-data-[variant=soft]/command:data-highlighted:text-foreground",
  "data-disabled:opacity-50 data-pending:opacity-70",
  "group-data-has-icons/command-list:[&:not([data-has-icon])]:ps-(--ok-command-inset)",
  "[&_svg]:size-4 [&_svg]:shrink-0",
].join(" ");

// A destructive row is red while it rests and a light red while it is highlighted.
const DESTRUCTIVE =
  "data-destructive:text-destructive data-destructive:data-highlighted:bg-destructive/10 data-destructive:data-highlighted:text-destructive";

type CommandItemProps = Omit<React.ComponentProps<typeof CommandItemPrimitive>, "className"> & {
  className?: string;
  /** Lines the row up with the ones that have an icon, when it has none itself. */
  inset?: boolean;
  /**
   * The command cannot be undone, such as a deletion. It is red, and it carries
   * `data-agent-confirm`, so an agent asks a person before it presses it.
   */
  destructive?: boolean;
};

// The text a command is searched by, when it is not given as `label`: its string content, or the
// string a CommandItemText inside it holds.
function textOf(children: React.ReactNode): string | undefined {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  const parts: string[] = [];
  let found = false;
  React.Children.forEach(children, (child) => {
    if (typeof child === "string") {
      parts.push(child);
      found = true;
    } else if (React.isValidElement(child)) {
      const props = child.props as { children?: React.ReactNode };
      if (child.type === CommandItemText || child.type === React.Fragment) {
        const inner = textOf(props.children);
        if (inner !== undefined) {
          parts.push(inner);
          found = true;
        }
      }
    }
  });
  return found ? parts.join("").trim() : undefined;
}

// Text beside an icon or a shortcut is the command's text too: it takes the rest of the row and is
// marked where the search matched, so a row is built the same whether it is only text or not.
function withText(children: React.ReactNode): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let text = "";
  const flush = () => {
    if (text.trim()) {
      parts.push(<CommandItemText key={`text-${parts.length}`}>{text.trim()}</CommandItemText>);
    }
    text = "";
  };
  for (const child of React.Children.toArray(children)) {
    if (typeof child === "string" || typeof child === "number") {
      text += child;
    } else {
      flush();
      parts.push(child);
    }
  }
  flush();
  return parts;
}

/**
 * A command. Pressing it, or Enter while it is highlighted, runs it: `onSelect` first, then the
 * Command's `onAction` with its `value`; a promise from either keeps it pending. `shortcut` runs
 * it from anywhere while the list is mounted, even when the search hides it, and a
 * `CommandShortcut` inside shows the keys. `page` opens a `CommandPage`. Text content is searched
 * and marked; give `label` when the content is more than text. A disabled command is skipped by
 * the arrow keys.
 */
function CommandItem({
  className,
  inset,
  destructive,
  label,
  children,
  ...props
}: CommandItemProps) {
  const messages = useMessages();
  const content = typeof children === "function" ? children : withText(children);
  return (
    <CommandItemPrimitive
      label={label ?? (typeof children === "function" ? undefined : textOf(children))}
      data-destructive={destructive ? "" : undefined}
      data-agent-confirm={destructive ? messages.confirmByPerson : undefined}
      {...props}
      className={cn(ROW, DESTRUCTIVE, inset && "ps-(--ok-command-inset)", className)}
    >
      {content}
    </CommandItemPrimitive>
  );
}

/**
 * An icon in a command. Screen readers, typeahead and the search skip it, and `mirror` flips it in
 * RTL text, for icons that point a way. A list with an icon in some commands lines the
 * others up.
 */
function CommandItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof CommandItemIconPrimitive>) {
  return (
    <CommandItemIconPrimitive
      {...props}
      className={cn(
        "inline-flex shrink-0 text-muted-foreground [&_svg]:size-4",
        className as string,
      )}
    />
  );
}

type CommandItemTextProps = Omit<
  React.ComponentProps<typeof CommandItemTextPrimitive>,
  "className" | "children"
> & {
  className?: string;
  /** Text, or a function of the matched pieces; without it the command's label. */
  children?:
    | React.ReactNode
    | ((text: { segments: MatchSegment[]; matched: boolean }) => React.ReactNode);
};

/**
 * The command's text, with what the search matched in bold. It marks the way `commandFilter`
 * matches, so a search for "احمد" marks "أحمد". Without content it shows the command's label.
 */
function CommandItemText({ className, children, ...props }: CommandItemTextProps) {
  const { query } = useCommandState();
  const custom = typeof children === "function" ? children : undefined;
  const text = typeof children === "string" ? children : undefined;
  return (
    <CommandItemTextPrimitive
      {...props}
      className={cn(
        "min-w-0 flex-1 truncate [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-inherit",
        className,
      )}
    >
      {(state: { segments: MatchSegment[]; matched: boolean }) => {
        if (custom) return custom(state);
        const whole = state.segments.map((segment) => segment.text).join("") || text || "";
        const segments = query.trim()
          ? matchCommandText(whole, query)
          : [{ text: whole, match: false }];
        return segments.map((segment, index) =>
          segment.match ? <mark key={index}>{segment.text}</mark> : segment.text,
        );
      }}
    </CommandItemTextPrimitive>
  );
}

/**
 * The keys of the command's `shortcut`, such as `⌘P` or `Ctrl+P`, at the end of the row. UI SDK
 * isolates them from the text around them, so they read as LTR and keep Western digits in every
 * language. Screen readers hear `aria-keyshortcuts` on the command instead.
 */
function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<typeof CommandShortcutPrimitive>) {
  return (
    <CommandShortcutPrimitive
      {...props}
      className={cn(
        "ms-auto shrink-0 text-xs tabular-nums whitespace-nowrap text-muted-foreground",
        className as string,
      )}
    />
  );
}

/**
 * Commands shown while this page is on top. Without `value` it is the first page. A command's
 * `page` opens one. It renders no element.
 */
function CommandPage(props: React.ComponentProps<typeof CommandPagePrimitive>) {
  return <CommandPagePrimitive {...props} />;
}

type CommandBreadcrumbProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The text of each page, by its value. A page without one shows its value. */
  labels?: Record<string, string>;
  /** A first crumb for the page before any is opened, which goes back to it. */
  rootLabel?: string;
};

/**
 * The pages that are open, as a row of crumbs above the field. Pressing one goes back to it, and
 * Backspace in an empty field goes back one. It draws nothing on the first page.
 */
function CommandBreadcrumb({ labels, rootLabel, className, ...props }: CommandBreadcrumbProps) {
  const { pages, controller } = useCommandState();
  const messages = useMessages();
  if (pages.length === 0) return null;
  const crumbs = [
    ...(rootLabel ? [{ key: "", label: rootLabel, to: [] as string[] }] : []),
    ...pages.map((page, index) => ({
      key: page,
      label: labels?.[page] ?? page,
      to: pages.slice(0, index + 1),
    })),
  ];
  return (
    <div
      role="group"
      aria-label={messages.commandPages}
      data-slot="command-breadcrumb"
      {...props}
      className={cn(
        "flex shrink-0 flex-wrap items-center gap-1 px-(--ok-command-gutter) pt-2 text-xs text-muted-foreground",
        className,
      )}
    >
      {crumbs.map((crumb, index) => {
        const current = index === crumbs.length - 1;
        return (
          <React.Fragment key={`${index}-${crumb.key}`}>
            {index > 0 ? (
              <Icon icon={ArrowLeft01Icon} size={12} className="rotate-180" aria-hidden="true" />
            ) : null}
            <button
              type="button"
              tabIndex={-1}
              aria-current={current ? "page" : undefined}
              // The field keeps the keyboard focus: a press on a crumb must not take it.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                controller.setPages(crumb.to, { reason: "imperative" });
                controller.focus();
              }}
              className={cn(
                "inline-flex h-6 cursor-default items-center rounded-(--ok-radius-control-xs) bg-muted px-2 text-xs outline-none hover:bg-foreground/10 hover:text-foreground",
                current && "text-foreground",
              )}
            >
              {crumb.label}
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
}

/**
 * Draws a data list, the `items` of a Command, with these parts: commands with their icons and
 * shortcuts, groups, separators and, for a command with `items`, the page it opens. A
 * `CommandList` with no children does it for you; use it to lay the rows out yourself.
 */
function CommandItems({ items }: { items: CommandListData }) {
  return (
    <>
      {items.map((entry, index) => {
        if (typeof entry !== "string" && "type" in entry) {
          if (entry.type === "separator") return <CommandSeparator key={`separator-${index}`} />;
          return (
            <CommandGroup key={`group-${index}-${entry.label ?? ""}`}>
              {entry.label ? <CommandGroupLabel>{entry.label}</CommandGroupLabel> : null}
              <CommandItems items={entry.items} />
            </CommandGroup>
          );
        }
        const item: CommandEntry =
          typeof entry === "string" ? { value: entry, label: entry } : entry;
        return (
          <CommandItem
            key={item.value}
            value={item.value}
            label={item.label}
            keywords={item.keywords}
            disabled={item.disabled}
            shortcut={item.shortcut}
            destructive={item.destructive}
          >
            {item.icon ? (
              <CommandItemIcon>
                <Icon icon={item.icon} />
              </CommandItemIcon>
            ) : null}
            <CommandItemText />
            {item.shortcut ? <CommandShortcut /> : null}
          </CommandItem>
        );
      })}
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// The dialog: a command palette.
// ---------------------------------------------------------------------------------------------

type DialogProps = React.ComponentProps<typeof Dialog>;

type CommandDialogProps = Omit<CommandProps, "className" | "children"> & {
  /** Controls whether it is open. Pair it with `onOpenChange`. */
  open?: boolean;
  /** Starts it open. */
  defaultOpen?: boolean;
  /** Runs when it wants to open or close. `details.reason` says why and `details.cancel()` stops it. */
  onOpenChange?: DialogProps["onOpenChange"];
  /** Opens, closes and inspects it from anywhere. Create one with `createDialogController()`. */
  dialogController?: DialogProps["controller"];
  /** Opens it from anywhere on the page, such as `"mod+k"`: Command on Apple platforms, Control elsewhere. The same keys close it. */
  shortcut?: string;
  /** The dialog's name, read by screen readers and not drawn. */
  title?: string;
  /** What the dialog is for, read by screen readers and not drawn. */
  description?: string;
  /** Closes it when a command runs, once the promise it returned has settled. On by default. */
  closeOnAction?: boolean;
  /** `"auto"` (the default) shows a bottom sheet on a small touch screen, `"sheet"` always does. */
  presentation?: DialogProps["presentation"];
  /** How wide the panel may be. `default` is 32rem. */
  size?: React.ComponentProps<typeof DialogContent>["size"];
  /** Whether the page behind is dimmed and inert. */
  modal?: DialogProps["modal"];
  /** The class of the panel. */
  className?: string;
  children?: React.ReactNode;
};

const isPromise = (value: unknown): value is PromiseLike<unknown> =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as PromiseLike<unknown>).then === "function";

// The panel follows the look of the field. `soft` has no edge and a filled surface, `bare` no
// edge and no shadow.
const PANEL_VARIANT: Record<FieldVariant, string> = {
  outline: "",
  soft: "border-transparent bg-secondary",
  bare: "border-transparent shadow-none",
};

// A palette sits near the top of the screen so the field stays where it is while the list grows
// and shrinks. The dialog's own padding and gap are taken off, because the Command draws its own.
const PANEL = [
  "gap-0 overflow-hidden [--ok-dialog-pad:0px]",
  "not-data-[presentation=sheet]:top-[min(12dvh,6rem)] not-data-[presentation=sheet]:bottom-auto",
  "data-[presentation=sheet]:before:my-2",
].join(" ");

/**
 * A command palette: a Command in a Dialog. `shortcut="mod+k"` opens it from anywhere on the page
 * and closes it again, `open` and `onOpenChange` or a `dialogController` open it from code, and a
 * command that runs closes it. It has no trigger: put your own button beside it. On a small touch
 * screen it is a bottom sheet. The Command inside takes every prop a Command does.
 */
function CommandDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  dialogController,
  shortcut,
  title,
  description,
  closeOnAction = true,
  presentation = "auto",
  size,
  modal,
  className,
  children,
  variant: ownVariant,
  focusRing,
  onAction,
  ...props
}: CommandDialogProps) {
  const messages = useMessages();
  const { variant } = useFieldLook({ variant: ownVariant });
  const [inner, setInner] = React.useState(defaultOpen);
  const controlled = open !== undefined;
  const current = controlled ? open : inner;
  const panel = React.useRef<HTMLDivElement>(null);

  const change = React.useCallback<NonNullable<DialogProps["onOpenChange"]>>(
    (next, details) => {
      if (!controlled) setInner(next);
      onOpenChange?.(next, details);
    },
    [controlled, onOpenChange],
  );
  const toggle = (next: boolean) => {
    if (dialogController) dialogController.setOpen(next);
    else if (!controlled) setInner(next);
    else onOpenChange?.(next, { reason: "shortcut" } as Parameters<typeof change>[1]);
  };

  // Opens from anywhere. A modal dialog pauses the page's shortcuts, so the same keys are
  // registered again for the panel, which is how they close it.
  useShortcut(shortcut ?? null, () => toggle(true), {
    when: () => !(dialogController?.isOpen() ?? current),
  });
  useShortcut(shortcut ?? null, () => toggle(false), { layer: panel });

  const action: CommandProps["onAction"] = (value, details) => {
    const result = onAction?.(value, details);
    if (closeOnAction) {
      if (isPromise(result))
        void Promise.resolve(result).then(
          () => toggle(false),
          () => undefined,
        );
      else toggle(false);
    }
    return result;
  };

  return (
    <Dialog
      {...(dialogController ? { controller: dialogController } : { open: current })}
      onOpenChange={change}
      presentation={presentation}
      modal={modal}
    >
      <DialogContent
        ref={panel}
        size={size}
        className={cn(PANEL, PANEL_VARIANT[variant], className)}
      >
        <DialogTitle className="sr-only">{title ?? messages.commandPalette}</DialogTitle>
        {description ? (
          <DialogDescription className="sr-only">{description}</DialogDescription>
        ) : null}
        <EmbeddedContext.Provider value>
          <Command variant={variant} focusRing={focusRing} onAction={action} {...props}>
            {children}
          </Command>
        </EmbeddedContext.Provider>
      </DialogContent>
    </Dialog>
  );
}

export {
  Command,
  CommandBreadcrumb,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandItems,
  CommandItemText,
  CommandList,
  CommandPage,
  CommandSeparator,
  CommandShortcut,
  CommandStatus,
  createCommandController,
};
export type {
  CommandDialogProps,
  CommandEntry,
  CommandInputProps,
  CommandItemProps,
  CommandListData,
  CommandProps,
};
