// SPDX-License-Identifier: Apache-2.0
"use client";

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
import { Icon, SourceIcon, type IconSource } from "@/components/okui/icon";
import { Kbd } from "@/components/okui/kbd";
import { Loader } from "@/components/okui/loader";
import { useMessages } from "@/hooks/okui/use-messages";
import { useActionFeedback } from "@/lib/okui/feedback";
import { controlSize } from "@/lib/okui/control";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { SearchIcon } from "@/lib/okui/icons/search";
import {
  matchSearchText as matchCommandText,
  searchFilter as commandFilter,
} from "@/lib/okui/search";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------------------------
// The component.
// ---------------------------------------------------------------------------------------------

/** One command as data. `icon` and `destructive` are OKUI's, drawn by `CommandItems`. */
type CommandEntry = Omit<CommandDataItem, "items"> & {
  icon?: IconSource;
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
  focusLine: boolean;
};

const CommandContext = React.createContext<CommandState | null>(null);

function useCommandState(): CommandState {
  const state = React.useContext(CommandContext);
  if (!state) throw new Error("A part of Command must sit inside a Command.");
  return state;
}

// A Command in a CommandDialog has no box of its own: the dialog's panel is the surface.
const EmbeddedContext = React.createContext(false);

// Component tokens (rule 13), set on the box and read by the parts inside it:
//
//   --ok-command-row     the height of a row: a step of the row ladder (`--ok-row-sm`, `-md`, `-lg`)
//   --ok-command-icon    the icon of a row: the icon of the control size beside it
//   --ok-command-input   the height of the search row
//   --ok-command-pad     the padding of the list, and so the space between the box's edge and a row
//                        (the inset a row's corner is taken from)
//   --ok-command-px      the room at the start and the end of a row
//   --ok-command-gap     the space between the parts of a row
//   --ok-command-inset   where the text of a row begins when another row has an icon: a row, an icon
//                        and a gap in
//   --ok-command-gutter  where the text of the search, the labels, the status and the footer begin: the
//                        same place the text of a row does
//   --ok-command-list-height  how tall the list may grow before it scrolls
//   --ok-command-mark    the color of the line under the field while it has the keyboard focus
//
// The box is the overlay level of the layer rules: the float surface under exactly `shadow-lg`, with
// the hairline of an overlay (`--ok-edge-overlay`, clear in light, a faint line of the text color in
// dark) and the edge `ok-edge-contrast` gives back under more contrast. In a CommandDialog the
// dialog's panel is the surface, so the box has none of it, and a `bare` one, set into a popover or
// a card, has none either. A row is lit by one step of fill (`--ok-fill-2`).
const SURFACE = [
  "group/command ok-text flex w-full min-w-0 flex-col overflow-hidden text-popover-foreground outline-transparent",
  "[--ok-command-pad:var(--ok-space-stack-xs)] [--ok-command-px:var(--ok-space-inset-xs)] [--ok-command-gap:var(--ok-space-stack-sm)] [--ok-command-inset:calc(var(--ok-command-px)+var(--ok-command-icon)+var(--ok-command-gap))] [--ok-command-gutter:calc(var(--ok-command-pad)+var(--ok-command-px))] [--ok-command-input:var(--ok-control-xl)] [--ok-command-list-height:18rem]",
  "[--ok-radius-outer:var(--ok-radius-surface)] [--ok-inset:var(--ok-command-pad)] rounded-(--ok-radius-surface)",
  "data-[loading]:cursor-progress",
].join(" ");

// The two boxes: its own surface, or none (set into a surface of the page's, or the dialog's).
const BOX = {
  soft: "ok-edge-contrast border border-(--ok-edge-overlay) bg-(--ok-surface-float) shadow-lg",
  bare: "bg-transparent",
} as const;

const EMBEDDED =
  "bg-transparent [--ok-radius-outer:var(--ok-radius-surface-lg)] group-data-[presentation=sheet]/dialog:[--ok-command-list-height:min(28rem,55dvh)] [--ok-command-list-height:min(24rem,60dvh)]";

// The height and the text of a row, and the icon, by the size of the command: the row ladder, with the
// icon of the control size that has the same text.
const ROW_SIZE = {
  sm: "ok-step-xs [--ok-command-row:var(--ok-row-sm)] [--ok-command-icon:var(--ok-control-sm-icon)]",
  default:
    "ok-step-sm [--ok-command-row:var(--ok-row-md)] [--ok-command-icon:var(--ok-control-md-icon)]",
  lg: "ok-step-base [--ok-command-row:var(--ok-row-lg)] [--ok-command-icon:var(--ok-control-xl-icon)]",
} as const;

type RowSize = keyof typeof ROW_SIZE;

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
  /** The height of a row, its icon and its text: `sm` (28px), `default` (32px) or `lg` (36px). */
  size?: RowSize;
  /**
   * The box: `soft` (the default) is the overlay surface, a float fill under a large shadow; `bare`
   * has none, for a command set into a popover, a card or a sheet that is the surface already. A
   * CommandDialog has none either way.
   */
  surface?: "soft" | "bare";
  /** Turns the divider under the search into a line in the focus color while the search has the keyboard focus. */
  focusLine?: boolean;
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
  size = "default",
  surface = "soft",
  focusLine = false,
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
  onAction,
  ...props
}: CommandProps) {
  const messages = useMessages();
  // Running a command answers with a sound if the page has a provider.
  const handleAction = useActionFeedback(onAction);
  const embedded = React.useContext(EmbeddedContext);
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
      focusLine,
    }),
    [query, typed, pages, opened, active, items, status, embedded, focusLine],
  );
  return (
    <CommandContext.Provider value={state}>
      <CommandPrimitive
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
        onAction={handleAction}
        className={cn(SURFACE, ROW_SIZE[size], embedded ? EMBEDDED : BOX[surface], className)}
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

// UI SDK draws a list of its own, unstyled, for a Command given `items` while no list is placed, as
// when the children leave CommandList out or show it only some of the time. This names the element
// without drawing it, so no list appears that was not asked for.
function OwnList({ children }: { children?: React.ReactNode }) {
  void children;
  return null;
}

// The search is a bare field: no box, no fill, only the text and the caret, with a divider under it
// (a step of fill; the strong border under more contrast). With `focusLine` the divider takes the
// focus color, 1px, and 2px under more contrast, while the search has the keyboard focus.
const INPUT_ROW =
  "flex h-(--ok-command-input) shrink-0 items-center gap-(--ok-command-gap) border-b border-(--ok-fill-2) px-(--ok-command-gutter) text-muted-foreground contrast-more:border-(--border-strong) group-data-[presentation=sheet]/dialog:h-(--ok-control-2xl)";
const INPUT_ROW_LINE =
  "[--ok-command-mark:var(--ok-ring-color)] contrast-more:[--ok-command-mark:var(--foreground)] has-[input:focus-visible]:border-(--ok-command-mark) contrast-more:has-[input:focus-visible]:border-b-2";

type CommandInputProps = Omit<React.ComponentProps<typeof CommandInputPrimitive>, "className"> & {
  /** The class of the field itself. The row around it is drawn for you. */
  className?: string;
  /** The icon before the field, a search glass by default. `false` leaves it out. */
  icon?: IconSource | false;
};

/**
 * The search field, in a row with a search icon and, while results load, a spinner. It is a
 * combobox that keeps focus while the arrow keys move the highlight, and it is named by
 * `aria-label` ("Search commands" in the page's language unless you give one). Backspace in an
 * empty field goes back a page, and Escape clears it, then goes back.
 */
function CommandInput({ className, icon, placeholder, ...props }: CommandInputProps) {
  const messages = useMessages();
  const { loading, focusLine } = useCommandState();
  const named = props["aria-label"] ?? props["aria-labelledby"];
  return (
    <div data-slot="command-input-row" className={cn(INPUT_ROW, focusLine && INPUT_ROW_LINE)}>
      {icon === false ? null : (
        <SourceIcon
          source={icon ?? SearchIcon}
          size={16}
          className="size-(--ok-command-icon) shrink-0"
          aria-hidden="true"
        />
      )}
      <CommandInputPrimitive
        placeholder={placeholder ?? messages.commandPlaceholder}
        {...props}
        aria-label={named ? props["aria-label"] : messages.commandSearch}
        className={cn(
          "ok-text h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none forced-colors:border-0 pointer-coarse:text-base",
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
      className={cn(
        "px-(--ok-space-inset-sm) py-(--ok-space-inset-lg) text-center text-muted-foreground empty:hidden",
        className,
      )}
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
        "flex items-center gap-(--ok-command-gap) px-(--ok-command-gutter) py-(--ok-space-stack-xs) text-xs text-muted-foreground empty:hidden",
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

/**
 * A band under the list for what helps the person using it, such as the keys that move, open and
 * close it, drawn with `Kbd`. It is a band of the box, a step of fill off it with no line, and a line
 * returns under more contrast. Put it last in the Command, outside the list, so it stays while the list
 * scrolls. It is not part of the search or of the arrow keys.
 */
function CommandFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="command-footer"
      {...props}
      className={cn(
        "flex shrink-0 flex-wrap items-center gap-x-(--ok-space-stack-lg) gap-y-(--ok-space-stack-xs) bg-(--ok-fill-1) px-(--ok-command-gutter) py-(--ok-space-stack-sm) text-xs text-muted-foreground contrast-more:border-t contrast-more:border-foreground forced-colors:border-t",
        className,
      )}
    />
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
        "ok-text px-(--ok-command-px) py-(--ok-space-stack-xs) text-xs font-medium text-muted-foreground",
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
      className={cn(
        "-mx-(--ok-command-pad) my-(--ok-space-stack-xs) h-px bg-(--ok-fill-2)",
        className as string,
      )}
    />
  );
}

// A row. The highlighted one is one step of fill (`--ok-fill-2`), whatever the row is, and a disabled
// one dims. Its corner is the box's minus the list's padding (`rounded-inner`). A row with no icon
// lines up with the ones that have one, once the list has any.
const ROW = [
  "relative flex min-h-(--ok-command-row) cursor-default items-center gap-(--ok-command-gap) rounded-inner px-(--ok-command-px) text-start outline-none select-none",
  "group-data-[presentation=sheet]/dialog:min-h-(--ok-hit-min)",
  "data-highlighted:bg-(--ok-fill-2)",
  "data-disabled:opacity-50 data-pending:opacity-70",
  "group-data-has-icons/command-list:[&:not([data-has-icon])]:ps-(--ok-command-inset)",
  "[&_svg]:shrink-0",
].join(" ");

// A destructive row is red while it rests and while it is highlighted; the fill is the same step.
const DESTRUCTIVE = "data-destructive:text-destructive";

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
  const content =
    typeof children === "function" ? (
      children
    ) : (
      <ShortcutContext.Provider value={props.shortcut}>
        {withText(children)}
      </ShortcutContext.Provider>
    );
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
        "inline-flex shrink-0 text-muted-foreground [&_svg]:size-(--ok-command-icon)",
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

// The `shortcut` of the command a CommandShortcut is in, so it can draw the keys itself.
const ShortcutContext = React.createContext<string | undefined>(undefined);

/**
 * The keys of the command's `shortcut`, such as `⌘P` or `Ctrl+P`, at the end of the row, drawn as the
 * `Kbd` caps of the size beside a row. UI SDK isolates them from the text around them, so they read
 * as LTR and keep Western digits in every language. Screen readers hear `aria-keyshortcuts` on the
 * command instead, so the caps are decorative.
 */
function CommandShortcut({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandShortcutPrimitive>) {
  const inherited = React.useContext(ShortcutContext);
  const keys = props.shortcut ?? inherited;
  return (
    <CommandShortcutPrimitive
      {...props}
      className={cn("ms-auto inline-flex shrink-0", className as string)}
    >
      {children ?? (keys ? <Kbd keys={keys} size="sm" variant="inherit" decorative /> : undefined)}
    </CommandShortcutPrimitive>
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

// A crumb is a chip as tall as the smallest control (`--ok-control-xs`, the same as a Button of that
// size), a step of fill, washed by a hover. The field keeps the focus, so it takes none itself.
const CRUMB = [
  "ok-press ok-hover inline-flex cursor-default items-center rounded-(--ok-radius-control) bg-(--ok-fill-1) outline-none [--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)]",
  controlSize("xs").height,
  controlSize("xs").px,
  controlSize("xs").text,
].join(" ");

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
        "flex shrink-0 flex-wrap items-center gap-(--ok-space-stack-xs) px-(--ok-command-gutter) pt-(--ok-space-stack-sm) text-xs text-muted-foreground",
        className,
      )}
    >
      {crumbs.map((crumb, index) => {
        const current = index === crumbs.length - 1;
        return (
          <React.Fragment key={`${index}-${crumb.key}`}>
            {index > 0 ? (
              <Icon
                icon={ChevronLeftIcon}
                size={12}
                className="size-(--ok-control-xs-icon) rotate-180"
                aria-hidden="true"
              />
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
              className={cn(CRUMB, current && "text-foreground")}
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
                <SourceIcon source={item.icon} />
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

type CommandDialogProps = Omit<CommandProps, "className" | "children" | "surface" | "size"> & {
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
  /** The height of the rows inside, on the row ladder: `sm` 28, `default` 32, `lg` 36. */
  rowSize?: CommandProps["size"];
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
  rowSize,
  modal,
  className,
  children,
  onAction,
  ...props
}: CommandDialogProps) {
  const messages = useMessages();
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
      <DialogContent ref={panel} size={size} className={cn(PANEL, className)}>
        <DialogTitle className="sr-only">{title ?? messages.commandPalette}</DialogTitle>
        {description ? (
          <DialogDescription className="sr-only">{description}</DialogDescription>
        ) : null}
        <EmbeddedContext.Provider value>
          <Command onAction={action} size={rowSize} {...props}>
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
  CommandFooter,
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
  commandFilter,
  createCommandController,
  matchCommandText,
};
export type {
  CommandDialogProps,
  CommandEntry,
  CommandInputProps,
  CommandItemProps,
  CommandListData,
  CommandProps,
};
