// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  type ListAnnouncement,
} from "@ui-sdk/react/autocomplete";
import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts";
import { LazyMotion, MotionConfig, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { fieldLook, LIT_EDGE, POPUP_LOOK } from "@/lib/okui/look-maps";
import { useMessages } from "@/hooks/okui/use-messages";
import { controlSize, GROUP_SURFACE, type ControlSize, fieldFocus } from "@/lib/okui/control";
import { useFeedback } from "@/lib/okui/feedback";
import { CloseIcon } from "@/lib/okui/icons/close";
import { SearchIcon } from "@/lib/okui/icons/search";
import { SPRING_PANEL } from "@/lib/okui/motion";
import { matchSearchText, searchFilter } from "@/lib/okui/search";
import { cn } from "@/lib/utils";

type ExpandingSearchSize = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
type ExpandingSearchAnchor = "start" | "center" | "end";
type ExpandingSearchStatus = "idle" | "loading" | "error";

/** One result, or one recent search. `id` is what `onSelect` reports and the list is keyed by. */
type ExpandingSearchItem = {
  id: string;
  /** The text that is searched, marked where it matched, and read as the name of the result. */
  title: string;
  /** A second line under the title, such as a place or a date. It is not searched. */
  meta?: string;
  /** The heading it is listed under. Results with no group come first, with no heading. */
  group?: string;
  /** An icon before the title, in a small box. Decorative: the title names the result. */
  icon?: React.ReactNode;
  /** More words that find it, without showing them. */
  keywords?: string[];
  disabled?: boolean;
};

type ExpandingSearchFilter =
  | false
  | ((item: ExpandingSearchItem, query: string) => number | boolean);

type OpenReason = "press" | "focus" | "shortcut" | "escape" | "blur" | "select" | "imperative";

type ExpandingSearchProps = {
  /**
   * The name of the button, the field and the results, such as "Search projects and docs". It is
   * "Search" in the page's language unless you give one. It is also the placeholder.
   */
  label?: string;
  /** The placeholder of the open field. It is `label` unless you give one. */
  placeholder?: string;
  /** The results the text is searched in, by title and keywords. */
  items?: readonly ExpandingSearchItem[];
  /** Shown while the text is empty, such as recent searches. They open as the field gets focus. */
  suggestions?: readonly ExpandingSearchItem[];
  /** The heading over `suggestions`. "Recent" in the page's language unless you give one. */
  suggestionsLabel?: string;
  /**
   * How the text narrows `items`. The default ignores case, accents and Arabic diacritics, folds
   * the letters Arabic spells more than one way, and ranks the best match first. A function that
   * returns a score (0 hides it) or a boolean, or `false` to show `items` as given, for results a
   * server already filtered.
   */
  filter?: ExpandingSearchFilter;
  /** The most results shown. 6 by default. */
  maxResults?: number;
  /** The tip under the no-results line. It is a hint in the page's language unless you give one. */
  emptyHint?: React.ReactNode;
  /** Called with the result that was chosen. The text is then cleared and the field folds back. */
  onSelect?: (item: ExpandingSearchItem) => void;
  /** Whether the field is open. Pass it to control it. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Called when the field opens or folds, and why. */
  onOpenChange?: (open: boolean, reason: OpenReason) => void;
  /** The text. Pass it to control it. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /**
   * Called with the trimmed text on Enter when no result is highlighted, on a press of the
   * magnifier of an open field, and, with `debounce`, after typing pauses. Clearing searches an
   * empty text at once.
   */
  onSearch?: (query: string) => void;
  /** Milliseconds of quiet after typing before `onSearch` is called. */
  debounce?: number;
  /**
   * What opens it: a press on the button (default), or the button getting keyboard focus. With
   * `"focus"` the field takes the focus on, so a Tab press into it opens it.
   */
  openOn?: "press" | "focus";
  /** A key in the syntax of the UI SDK, such as `mod+k` or `/`, that opens the field and focuses it. */
  shortcut?: string;
  /** Where the button sits. The field grows away from it: toward the end for `start`, both ways for `center`. */
  anchor?: ExpandingSearchAnchor;
  /**
   * How wide the closed button is. A number is pixels. Without it the button is a square, as high as the
   * control. Wider, it shows the placeholder (and the key cap of `shortcut`) after the magnifier.
   */
  collapsedWidth?: number | string;
  /** How wide the open field grows, never past the room it has. A number is pixels. 320 by default. */
  expandedWidth?: number | string;
  /**
   * Fills the container: the root takes the whole row and the open field is as wide as it. The
   * button sits at `anchor` in it. Use it in a flexible cell of a toolbar.
   */
  fill?: boolean;
  /**
   * `true` (default): the field grows over what is next to it, so nothing moves. `false`: the root
   * itself grows in the flow, and the neighbors make room. `fill` does not need either.
   */
  overlay?: boolean;
  /** Folds back when the focus leaves the field. On by default. */
  collapseOnBlur?: boolean;
  /** Stays open while the field has text, after the focus has moved on. On by default. */
  keepOpenWhenFilled?: boolean;
  /** Whether a button clears the text. On by default. */
  clearable?: boolean;
  /** Shows a spinner in the field and tells a screen reader it is busy. */
  loading?: boolean;
  /** `loading` or `error` for results that arrive late; `error` shows a message in the list. */
  status?: ExpandingSearchStatus;
  /** Highlights the first result as you type, so Enter chooses it. On unless `onSearch` is given. */
  autoHighlight?: boolean;
  size?: ExpandingSearchSize;
  /** `outline`, `soft` (default) with a fill and no edge, or `bare` with no box. */
  variant?: FieldVariant;
  /** Shows the soft focus halo while the field has the keyboard focus. Off by default. */
  focusRing?: boolean;
  /** A `bare` field only: a thin line under the text while it has the keyboard focus, in the mark
   * color. Without it a bare field shows nothing but the caret. Means nothing on `soft`. */
  focusLine?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
  /** The class of the open field's box. */
  fieldClassName?: string;
  ref?: React.Ref<HTMLDivElement>;
  /** The text input, once it is open. */
  inputRef?: React.Ref<HTMLInputElement>;
};

// The sizes are the control bundle, so the button and the field sit level with a Button or an Input
// of the same size: `box` is the bundle's height, `side` the square of the magnifier, `row` the room
// the open row leaves for it, and `button` the icon size of Button. The text of the field follows
// Input: 16 px on a narrow screen, where a smaller one would make a phone zoom in on focus.
const BUNDLE: Record<ExpandingSearchSize, ControlSize> = {
  xs: "xs",
  sm: "sm",
  default: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
};

const SIZE: Record<
  ExpandingSearchSize,
  {
    radius: string;
    side: string;
    button: "icon-xs" | "icon-sm" | "icon" | "icon-lg" | "icon-xl" | "icon-2xl";
    text: string;
    row: string;
    token: string;
  }
> = {
  xs: {
    radius: "rounded-(--ok-radius-control-xs)",
    side: "size-(--ok-control-xs)",
    button: "icon-xs",
    text: "text-base md:text-xs",
    row: "ps-(--ok-control-xs)",
    token: "var(--ok-control-xs)",
  },
  sm: {
    radius: "rounded-(--ok-radius-control-sm)",
    side: "size-(--ok-control-sm)",
    button: "icon-sm",
    text: "text-base md:text-sm",
    row: "ps-(--ok-control-sm)",
    token: "var(--ok-control-sm)",
  },
  default: {
    radius: "rounded-(--ok-radius-control)",
    side: "size-(--ok-control-md)",
    button: "icon",
    text: "text-base md:text-sm",
    row: "ps-(--ok-control-md)",
    token: "var(--ok-control-md)",
  },
  lg: {
    radius: "rounded-(--ok-radius-control-lg)",
    side: "size-(--ok-control-lg)",
    button: "icon-lg",
    text: "text-base md:text-sm",
    row: "ps-(--ok-control-lg)",
    token: "var(--ok-control-lg)",
  },
  xl: {
    radius: "rounded-(--ok-radius-control-xl)",
    side: "size-(--ok-control-xl)",
    button: "icon-xl",
    text: "text-base",
    row: "ps-(--ok-control-xl)",
    token: "var(--ok-control-xl)",
  },
  "2xl": {
    radius: "rounded-(--ok-radius-control-2xl)",
    side: "size-(--ok-control-2xl)",
    button: "icon-2xl",
    text: "text-lg",
    row: "ps-(--ok-control-2xl)",
    token: "var(--ok-control-2xl)",
  },
};

// The three looks of a field on the box that draws the edge, as an Input Group has them.
const VARIANT: Record<FieldVariant, string> = fieldLook({ soft: "has-[[data-filled]]:bg-muted" });

// The list follows the look of its field, as the list of a Select does.
const POPUP =
  "group/popup ok-popup ok-text m-0 max-h-[min(22rem,var(--available-height))] w-(--anchor-width) overflow-y-auto rounded-(--ok-radius-surface) bg-popover p-1 text-popover-foreground shadow-lg forced-colors:border";

const ROW = [
  "group/result flex min-h-11 cursor-default items-center gap-3 rounded-(--ok-radius-control-sm) px-2.5 py-1.5 text-start select-none",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
  "group-data-[variant=soft]/popup:data-highlighted:bg-foreground/10 group-data-[variant=soft]/popup:data-highlighted:text-foreground",
  "data-disabled:opacity-50",
].join(" ");

const END_EDGE = "pointer-events-none flex shrink-0 items-center gap-1 pe-1.5";

// What the text finds, best first. A filter that is `false` keeps the items as they came.
function rank(
  items: readonly ExpandingSearchItem[],
  query: string,
  filter: ExpandingSearchFilter | undefined,
): ExpandingSearchItem[] {
  if (filter === false || query.trim() === "") return [...items];
  const score = (item: ExpandingSearchItem) => {
    if (filter) {
      const result = filter(item, query);
      return result === true ? 1 : result === false ? 0 : result;
    }
    return searchFilter({ label: item.title, keywords: item.keywords }, query);
  };
  return items
    .map((item, index) => ({ item, index, score: score(item) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.item);
}

// Results with no group first, then each group in the order its best result was found.
function section(items: readonly ExpandingSearchItem[]) {
  const order: (string | undefined)[] = [];
  const by = new Map<string | undefined, ExpandingSearchItem[]>();
  for (const item of items) {
    if (!by.has(item.group)) {
      by.set(item.group, []);
      order.push(item.group);
    }
    by.get(item.group)!.push(item);
  }
  order.sort((a, b) => Number(a !== undefined) - Number(b !== undefined));
  return order.map((group) => ({ group, items: by.get(group)! }));
}

// The key cap and the name of the shortcut are read from the UI SDK, which formats them for the
// platform and the page. A hint is never asked for an empty key, so this part only exists with one.
function WithHint({
  shortcut,
  children,
}: {
  shortcut: string | undefined;
  children: (hint: { text: string; keys: string | undefined } | null) => React.ReactNode;
}) {
  if (!shortcut) return children(null);
  return <HintOf shortcut={shortcut}>{children}</HintOf>;
}

function HintOf({
  shortcut,
  children,
}: {
  shortcut: string;
  children: (hint: { text: string; keys: string | undefined }) => React.ReactNode;
}) {
  const hint = useShortcutHint(shortcut);
  return children({ text: hint.text, keys: hint.ariaKeyshortcuts });
}

// The cap sits inside the edge of the closed field, so at `xs` (an inner height of 22 px) it is
// smaller: a cap of 20 px would touch the edge.
function KeyCap({ text, size }: { text: string; size: ExpandingSearchSize }) {
  return (
    <kbd
      aria-hidden
      dir="ltr"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-(--ok-radius-control-xs) bg-(--ok-fill-2) font-sans text-2xs text-muted-foreground",
        // The size sets the line height too, so `leading-none` comes after it.
        size === "xs" ? "h-4 px-1 leading-none" : "h-5 px-1.5 leading-none",
      )}
    >
      {text}
    </kbd>
  );
}

function Marked({ text, query }: { text: string; query: string }) {
  const segments = React.useMemo(() => matchSearchText(text, query), [text, query]);
  return (
    <>
      {segments.map((segment, index) =>
        segment.match ? (
          <mark key={index} className="bg-transparent font-semibold text-inherit">
            {segment.text}
          </mark>
        ) : (
          <React.Fragment key={index}>{segment.text}</React.Fragment>
        ),
      )}
    </>
  );
}

function Result({ item, query }: { item: ExpandingSearchItem; query: string }) {
  return (
    <AutocompleteItem
      value={item.id}
      label={item.title}
      keywords={item.keywords}
      disabled={item.disabled}
      dir="auto"
      className={ROW}
    >
      {item.icon ? (
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-(--ok-radius-control-sm) bg-muted text-muted-foreground group-data-highlighted/result:bg-background/60 group-data-highlighted/result:text-accent-foreground [&_svg]:size-4"
        >
          {item.icon}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm">
          <Marked text={item.title} query={query} />
        </span>
        {item.meta ? (
          <span className="truncate text-xs text-muted-foreground group-data-highlighted/result:text-accent-foreground/75">
            {item.meta}
          </span>
        ) : null}
      </span>
    </AutocompleteItem>
  );
}

/**
 * An icon button that opens into a search field in the place it stands, with grouped, marked
 * results below it. It folds back on Escape, or when the focus leaves it with no text, and puts the
 * focus back on the button after Escape. It is a UI SDK Autocomplete, so the keys, the focus and
 * the announcements of the list are the SDK's. Use it where a full field would crowd a header or a
 * toolbar; to search a text in place use an `Input type="search"`, and for commands a Command.
 */
function ExpandingSearch({
  label: ownLabel,
  placeholder: ownPlaceholder,
  items = [],
  suggestions,
  suggestionsLabel,
  filter,
  maxResults = 6,
  emptyHint,
  onSelect,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSearch,
  debounce,
  openOn = "press",
  shortcut,
  anchor = "start",
  collapsedWidth,
  expandedWidth = 320,
  fill = false,
  overlay = true,
  collapseOnBlur = true,
  keepOpenWhenFilled = true,
  clearable = true,
  loading = false,
  status = "idle",
  autoHighlight,
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  disabled = false,
  name,
  className,
  fieldClassName,
  ref,
  inputRef,
}: ExpandingSearchProps) {
  const messages = useMessages();
  const { variant, focusRing, depth } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const reduced = useReducedMotion();
  const label = ownLabel ?? messages.search;
  const placeholder = ownPlaceholder ?? label;
  // A bare field has no box: no radius, and no fill under the open field, even where it covers what is
  // beside it. With the halo it has the box the halo is drawn on, with its radius.
  const flat = variant === "bare" && !focusRing;
  const look = {
    ...SIZE[size],
    radius: flat ? "rounded-none" : SIZE[size].radius,
    box: controlSize(BUNDLE[size]).height,
  };
  const fieldId = React.useId();

  // Open: its own state, or the parent's.
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
  const open = (openProp ?? ownOpen) && !disabled;
  // Text: its own, or the parent's.
  const [ownText, setOwnText] = React.useState(defaultValue);
  const text = valueProp ?? ownText;
  const filled = text !== "";
  const [listOpen, setListOpen] = React.useState(false);

  const root = React.useRef<HTMLDivElement>(null);
  const field = React.useRef<HTMLInputElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const [box, setBox] = React.useState<HTMLDivElement | null>(null);
  const composedRoot = useComposedRefs(ref, root);
  const composedField = useComposedRefs(inputRef, field);
  // What the next change of `open` should do with the focus: take it into the field, or give it
  // back to the button. A field that was open from the start, or opened by its parent, leaves it.
  const focusing = React.useRef<"field" | "button" | null>(null);
  const quiet = React.useRef(false);
  const emit = useFeedback();

  const change = React.useCallback(
    (next: boolean, reason: OpenReason) => {
      if (next === open) return;
      if (reason === "press" || reason === "focus" || reason === "shortcut") {
        focusing.current = "field";
      } else if (reason === "escape") {
        focusing.current = "button";
      }
      if (openProp === undefined) setOwnOpen(next);
      onOpenChange?.(next, reason);
      // The field opening from a press or a shortcut, and closing on Escape, answer with a sound.
      if (reason === "press" || reason === "shortcut" || reason === "escape")
        emit(next ? "open" : "close", { source: reason === "press" ? "pointer" : "keyboard" });
    },
    [open, openProp, onOpenChange, emit],
  );
  const setText = React.useCallback(
    (next: string) => {
      if (valueProp === undefined) setOwnText(next);
      onValueChange?.(next);
    },
    [valueProp, onValueChange],
  );

  React.useLayoutEffect(() => {
    const goal = focusing.current;
    if (goal === null) return;
    if (goal === "field" && open) field.current?.focus();
    if (goal === "button" && !open) {
      // The button comes back into the tab order with this commit, and takes the focus without
      // opening again when the field opens on focus.
      quiet.current = true;
      button.current?.focus();
      quiet.current = false;
    }
    focusing.current = null;
  }, [open]);

  // A search the text asks for. A pending one is dropped when another comes first.
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = React.useRef(onSearch);
  React.useLayoutEffect(() => {
    searchRef.current = onSearch;
  });
  const run = React.useCallback((query: string) => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    searchRef.current?.(query.trim());
  }, []);
  React.useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );
  const typed = (next: string) => {
    if (!onSearch) return;
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    if (next === "") run("");
    else if (debounce !== undefined) timer.current = setTimeout(() => run(next), debounce);
  };

  useShortcut(
    shortcut ?? null,
    () => {
      if (disabled) return;
      if (open) field.current?.focus();
      else change(true, "shortcut");
    },
    { description: label },
  );

  // The results: what the text finds, or the suggestions while it is empty.
  const hasQuery = text.trim() !== "";
  const results = React.useMemo(
    () => rank(items, text, filter).slice(0, Math.max(0, maxResults)),
    [items, text, filter, maxResults],
  );
  const shownSuggestions = !hasQuery && suggestions ? suggestions.slice(0, maxResults) : null;
  const sections = React.useMemo(() => section(results), [results]);
  const byId = React.useMemo(
    () => new Map([...items, ...(suggestions ?? [])].map((item) => [item.id, item])),
    [items, suggestions],
  );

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

  const busy = loading || status === "loading";
  const wide = collapsedWidth !== undefined;
  const closedWidth = collapsedWidth ?? look.token;
  const openWidth = fill ? "100%" : expandedWidth;

  const collapse = (reason: OpenReason) => {
    setListOpen(false);
    change(false, reason);
  };
  const leaves = (event: React.FocusEvent) => {
    if (!collapseOnBlur || !open) return;
    const next = event.relatedTarget as Node | null;
    if (next && (root.current?.contains(next) || box?.contains(next))) return;
    // The window losing focus is not the person moving on: the field is as they had it on return.
    if (typeof document !== "undefined" && !document.hasFocus()) return;
    if (filled && keepOpenWhenFilled) return;
    collapse("blur");
  };
  const choose = (item: ExpandingSearchItem) => {
    onSelect?.(item);
    emit("select", { source: "pointer" });
    if (valueProp === undefined) setOwnText("");
    onValueChange?.("");
    collapse("select");
  };

  const positioned = fill
    ? cn(
        "relative flex w-full",
        anchor === "end" && "justify-end",
        anchor === "center" && "justify-center",
      )
    : overlay
      ? "relative inline-block align-middle"
      : "relative inline-flex align-middle";
  // An overlay field is lifted out of the flow, so the root keeps the room of the button.
  const place =
    !fill && overlay
      ? cn(
          "absolute inset-y-0 z-(--ok-z-sticky) max-w-[calc(100vw-2rem)]",
          anchor === "start" && "start-0",
          anchor === "end" && "end-0",
          anchor === "center" && "start-0 end-0 mx-auto",
        )
      : "relative max-w-full";

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <div
          ref={composedRoot}
          role="search"
          aria-label={label}
          data-slot="expanding-search"
          data-state={open ? "open" : "closed"}
          data-size={size}
          data-variant={variant}
          data-anchor={anchor}
          data-disabled={disabled ? "" : undefined}
          style={
            !fill && overlay
              ? ({
                  width: closedWidth,
                  height: look.token,
                } as React.CSSProperties)
              : undefined
          }
          className={cn(positioned, className)}
          onBlur={leaves}
        >
          <Autocomplete
            value={text}
            onValueChange={(next, details) => {
              if (details.reason === "item-press") {
                // A result is chosen, not written into the field: the text is the query.
                details.cancel();
                const item = details.item ? byId.get(details.item.value) : undefined;
                if (item) choose(item);
                return;
              }
              setText(next);
              typed(next);
            }}
            onSubmit={(value) => {
              if (onSearch) run(value);
            }}
            open={open && listOpen}
            onOpenChange={(next) => {
              // Escape closes the list first. With the list closed it folds the field.
              if (open) setListOpen(next);
            }}
            filter={false}
            openOnFocus={Boolean(suggestions?.length)}
            autoHighlight={autoHighlight ?? onSearch === undefined}
            status={status === "error" ? "error" : busy ? "loading" : "idle"}
            announcement={said}
            name={name}
            disabled={disabled}
          >
            <WithHint shortcut={shortcut}>
              {(hint) => (
                <m.div
                  ref={setBox}
                  id={fieldId}
                  data-slot="expanding-search-field"
                  data-state={open ? "open" : "closed"}
                  data-variant={variant}
                  initial={false}
                  animate={{ width: open ? openWidth : closedWidth }}
                  transition={reduced ? { duration: 0 } : SPRING_PANEL}
                  className={cn(
                    "group/expanding-search",
                    look.box,
                    look.radius,
                    place,
                    // An overlay covers what is beside it, so the open field has a fill of its own
                    // under the translucent one of the look.
                    open && !fill && overlay && variant !== "bare" && "bg-background",
                  )}
                >
                  <div
                    className={cn(
                      GROUP_SURFACE,
                      "relative flex size-full items-center",
                      look.radius,
                      VARIANT[variant],
                      fieldFocus("within", variant, { focusRing, focusLine }),
                      !open && "cursor-pointer",
                      fieldClassName,
                    )}
                  >
                    {/* The open part: the text, then what sits at the end. It is out of the tab order
                      and the accessibility tree while the field is closed. */}
                    <div
                      inert={!open}
                      className={cn(
                        "absolute inset-0 flex items-center overflow-hidden transition-opacity duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
                        look.radius,
                        look.row,
                        open ? "opacity-100 delay-75 motion-reduce:delay-0" : "opacity-0",
                      )}
                    >
                      <AutocompleteInput
                        ref={composedField}
                        type="search"
                        dir="auto"
                        aria-label={label}
                        placeholder={placeholder}
                        autoComplete="off"
                        enterKeyHint="search"
                        aria-keyshortcuts={hint?.keys}
                        aria-busy={busy || undefined}
                        className={cn(
                          "ok-text h-full min-w-0 flex-1 appearance-none border-0 bg-transparent ps-1 pe-1 pb-0.5 text-foreground shadow-none outline-none placeholder:text-muted-foreground focus-visible:outline-none not-data-filled:[direction:inherit]",
                          "[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
                          look.text,
                        )}
                        onKeyDown={(event) => {
                          if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
                          // The list closes first, and the field folds when there is none to close.
                          if (listOpen) return;
                          event.preventDefault();
                          event.stopPropagation();
                          if (filled) setText("");
                          collapse("escape");
                        }}
                      />
                      <span className={END_EDGE}>
                        {busy ? <Loader aria-hidden size="sm" /> : null}
                        {hint && !filled ? (
                          <span className="group-focus-within/expanding-search:hidden">
                            <KeyCap text={hint.text} size={size} />
                          </span>
                        ) : null}
                      </span>
                      {clearable ? (
                        <AutocompleteClear
                          aria-label={messages.clear}
                          className="ok-press ok-focus-ring ok-hover relative me-1 inline-flex size-(--ok-control-xs) shrink-0 items-center justify-center rounded-(--ok-radius-control) text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Icon icon={CloseIcon} className="size-3.5" />
                        </AutocompleteClear>
                      ) : null}
                    </div>

                    {/* The button is the magnifier in both states. Closed it is the whole box and
                      opens the field; open it sits at the start and searches, and Escape puts the
                      focus back on it. */}
                    <Button
                      ref={button}
                      type="button"
                      variant="ghost"
                      size={look.button}
                      disabled={disabled}
                      aria-label={label}
                      aria-expanded={open}
                      aria-controls={fieldId}
                      aria-keyshortcuts={hint?.keys}
                      tabIndex={open ? -1 : 0}
                      title={hint && !open ? `${label} (${hint.text})` : undefined}
                      data-slot="expanding-search-trigger"
                      className={cn(
                        "absolute inset-y-0 start-0 z-(--ok-z-sticky) text-muted-foreground hover:bg-transparent hover:text-foreground aria-expanded:bg-transparent aria-expanded:text-muted-foreground aria-expanded:hover:text-foreground",
                        open && "hover:bg-none!",
                        look.radius,
                        open ? look.side : wide ? "w-full justify-start" : "w-full",
                      )}
                      onFocus={() => {
                        if (openOn === "focus" && !open && !quiet.current) change(true, "focus");
                      }}
                      onClick={() => {
                        if (!open) {
                          change(true, "press");
                          return;
                        }
                        // Open, the magnifier is the search button: it searches what is typed.
                        if (onSearch) run(text);
                        field.current?.focus();
                      }}
                    >
                      <span className={cn("grid shrink-0 place-items-center", look.side)}>
                        <Icon icon={SearchIcon} />
                      </span>
                      {wide && !open ? (
                        <>
                          <span className="min-w-0 flex-1 truncate pe-2 text-start text-sm font-normal text-muted-foreground">
                            {placeholder}
                          </span>
                          {hint ? (
                            <span className="flex items-center pe-2">
                              <KeyCap text={hint.text} size={size} />
                            </span>
                          ) : null}
                        </>
                      ) : null}
                    </Button>

                    <AutocompleteContent
                      anchor={box}
                      align="start"
                      sideOffset={6}
                      className={cn(POPUP, POPUP_LOOK[variant], depth && LIT_EDGE[variant])}
                      data-variant={variant}
                      aria-label={messages.expandingSearchResults}
                    >
                      <AutocompleteEmpty>
                        {(state) =>
                          status === "error" ? (
                            <p
                              role="alert"
                              className="px-3 py-5 text-center text-sm text-destructive"
                            >
                              {messages.expandingSearchError}
                            </p>
                          ) : state.empty && !state.loading && hasQuery ? (
                            <div className="px-3 py-5 text-center">
                              <p className="text-sm font-medium">{messages.noResults}</p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {emptyHint ?? messages.expandingSearchEmptyHint}
                              </p>
                            </div>
                          ) : null
                        }
                      </AutocompleteEmpty>
                      <AutocompleteList aria-label={messages.expandingSearchResults}>
                        {shownSuggestions ? (
                          <AutocompleteGroup className="not-first:mt-1">
                            <AutocompleteGroupLabel className="ok-text px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
                              {suggestionsLabel ?? messages.expandingSearchRecent}
                            </AutocompleteGroupLabel>
                            {shownSuggestions.map((item) => (
                              <Result key={item.id} item={item} query="" />
                            ))}
                          </AutocompleteGroup>
                        ) : (
                          sections.map((entry) =>
                            entry.group === undefined ? (
                              <React.Fragment key="__none">
                                {entry.items.map((item) => (
                                  <Result key={item.id} item={item} query={text} />
                                ))}
                              </React.Fragment>
                            ) : (
                              <AutocompleteGroup key={entry.group} className="not-first:mt-1">
                                <AutocompleteGroupLabel className="ok-text px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
                                  {entry.group}
                                </AutocompleteGroupLabel>
                                {entry.items.map((item) => (
                                  <Result key={item.id} item={item} query={text} />
                                ))}
                              </AutocompleteGroup>
                            ),
                          )
                        )}
                      </AutocompleteList>
                    </AutocompleteContent>
                  </div>
                </m.div>
              )}
            </WithHint>
          </Autocomplete>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}

export { ExpandingSearch };
export type {
  ExpandingSearchAnchor,
  ExpandingSearchFilter,
  ExpandingSearchItem,
  ExpandingSearchProps,
  ExpandingSearchSize,
  ExpandingSearchStatus,
};
