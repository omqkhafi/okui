// SPDX-License-Identifier: Apache-2.0
"use client";

import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts";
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
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { fieldLook, POPUP_LOOK } from "@/lib/okui/look-maps";
import { controlSize, GROUP_SURFACE, fieldFocus } from "@/lib/okui/control";
import { useFeedback } from "@/lib/okui/feedback";
import { CloseIcon } from "@/lib/okui/icons/close";
import { SearchIcon } from "@/lib/okui/icons/search";
import { INPUT_STEP, INPUT_TOKENS } from "@/lib/okui/input-core";
import type { FieldSize } from "@/lib/okui/inset";
import { matchSearchText, searchFilter } from "@/lib/okui/search";
import { cn } from "@/lib/utils";

/** One result, or one recent search. `id` is what `onResultSelect` reports and the list is keyed by. */
export type SearchInputItem = {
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

export type SearchInputFilter =
  | false
  | ((item: SearchInputItem, query: string) => number | boolean);

export type SearchInputStatus = "idle" | "loading" | "error";

/** Props of a search field that lists results. */
export type SearchItemsProps = {
  items?: readonly SearchInputItem[];
  recent?: readonly SearchInputItem[];
  recentLabel?: string;
  filter?: SearchInputFilter;
  maxResults?: number;
  emptyHint?: React.ReactNode;
  onResultSelect?: (item: SearchInputItem) => void;
  onSearch?: (query: string) => void;
  debounce?: number;
  loading?: boolean;
  status?: SearchInputStatus;
  autoHighlight?: boolean;
  clearable?: boolean;
  icon?: React.ReactNode | false;
  size?: FieldSize;
  variant?: "soft" | "bare";
  focusRing?: boolean;
  focusLine?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  name?: string;
  shortcut?: string;
  className?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  "aria-label"?: string;
  placeholder?: string;
  id?: string;
};

const VARIANT = fieldLook({ soft: "has-[[data-filled]]:bg-muted" });

const POPUP =
  "group/popup ok-popup ok-text m-0 max-h-[min(22rem,var(--available-height))] w-(--anchor-width) overflow-y-auto rounded-(--ok-radius-surface) bg-popover p-1 text-popover-foreground shadow-lg forced-colors:border";

const ROW = [
  "group/result flex min-h-11 cursor-default items-center gap-3 rounded-(--ok-radius-control-sm) px-2.5 py-1.5 text-start select-none",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
  "group-data-[variant=soft]/popup:data-highlighted:bg-foreground/10 group-data-[variant=soft]/popup:data-highlighted:text-foreground",
  "data-disabled:opacity-50",
].join(" ");

function rank(
  items: readonly SearchInputItem[],
  query: string,
  filter: SearchInputFilter | undefined,
): SearchInputItem[] {
  if (filter === false || query.trim() === "") return [...items];
  const score = (item: SearchInputItem) => {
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

function section(items: readonly SearchInputItem[]) {
  const order: (string | undefined)[] = [];
  const by = new Map<string | undefined, SearchInputItem[]>();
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

function Result({ item, query }: { item: SearchInputItem; query: string }) {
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
 * A search field whose text is matched against `items`. Results are grouped, and the letters that
 * matched are marked. Choosing one calls `onResultSelect`.
 */
export function SearchItems({
  items = [],
  recent,
  recentLabel,
  filter,
  maxResults = 6,
  emptyHint,
  onResultSelect,
  onSearch,
  debounce,
  loading = false,
  status = "idle",
  autoHighlight,
  clearable = true,
  icon,
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  fullWidth = false,
  disabled = false,
  name,
  shortcut,
  className,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  placeholder,
  ...rest
}: SearchItemsProps) {
  const messages = useMessages();
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const emit = useFeedback();
  const label = rest["aria-label"] ?? messages.search;
  const hint = placeholder ?? label;
  const [ownText, setOwnText] = React.useState(defaultValue);
  const text = valueProp ?? ownText;
  const [listOpen, setListOpen] = React.useState(false);
  const field = React.useRef<HTMLInputElement>(null);
  const [box, setBox] = React.useState<HTMLDivElement | null>(null);
  const composed = useComposedRefs(field);
  const look = controlSize(INPUT_STEP[size]);
  const keysHint = useShortcutHint(shortcut ?? "");
  useShortcut(shortcut ?? null, () => field.current?.focus(), { description: label });

  const setText = React.useCallback(
    (next: string) => {
      if (valueProp === undefined) setOwnText(next);
      onValueChange?.(next);
    },
    [valueProp, onValueChange],
  );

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

  const hasQuery = text.trim() !== "";
  const results = React.useMemo(
    () => rank(items, text, filter).slice(0, Math.max(0, maxResults)),
    [items, text, filter, maxResults],
  );
  const shownRecent = !hasQuery && recent ? recent.slice(0, maxResults) : null;
  const sections = React.useMemo(() => section(results), [results]);
  const byId = React.useMemo(
    () => new Map([...items, ...(recent ?? [])].map((item) => [item.id, item])),
    [items, recent],
  );
  const busy = loading || status === "loading";
  const shownIcon = icon === false ? null : (icon ?? <Icon icon={SearchIcon} />);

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

  const choose = (item: SearchInputItem) => {
    onResultSelect?.(item);
    emit("select", { source: "pointer" });
    if (valueProp === undefined) setOwnText("");
    onValueChange?.("");
    setListOpen(false);
  };

  return (
    <Autocomplete
      value={text}
      onValueChange={(next, details) => {
        if (details.reason === "item-press") {
          details.cancel();
          const item = details.item ? byId.get(details.item.value) : undefined;
          if (item) choose(item);
          return;
        }
        setText(next);
        if (!onSearch) return;
        if (timer.current !== null) clearTimeout(timer.current);
        if (next === "") run("");
        else if (debounce !== undefined) timer.current = setTimeout(() => run(next), debounce);
      }}
      onSubmit={(value) => {
        if (onSearch) run(value);
      }}
      open={listOpen}
      onOpenChange={setListOpen}
      filter={false}
      openOnFocus={Boolean(recent?.length)}
      autoHighlight={autoHighlight ?? onSearch === undefined}
      status={status === "error" ? "error" : busy ? "loading" : "idle"}
      announcement={said}
      name={name}
      disabled={disabled}
    >
      <div
        ref={setBox}
        data-slot="search-items"
        data-variant={variant}
        className={cn(
          GROUP_SURFACE,
          look.height,
          "relative flex items-center [--ok-radius-outer:var(--ok-radius-control)] [--ok-inset:var(--ok-chip-room)]",
          INPUT_TOKENS[size],
          fullWidth ? "w-full" : "w-80",
          VARIANT[variant],
          fieldFocus("within", variant, { focusRing, focusLine }),
          className,
        )}
      >
        {shownIcon ? (
          <span className="grid size-(--ok-control-md) shrink-0 place-items-center text-muted-foreground">
            {shownIcon}
          </span>
        ) : null}
        <AutocompleteInput
          ref={composed}
          id={rest.id}
          type="search"
          dir="auto"
          aria-label={label}
          aria-keyshortcuts={shortcut ? keysHint.ariaKeyshortcuts : undefined}
          placeholder={hint}
          autoComplete="off"
          enterKeyHint="search"
          aria-busy={busy || undefined}
          className="ok-text h-full min-w-0 flex-1 appearance-none border-0 bg-transparent ps-1 pe-1 text-foreground shadow-none outline-none placeholder:text-muted-foreground focus-visible:outline-none not-data-filled:[direction:inherit] [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
        />
        {busy ? <Loader aria-hidden size="sm" /> : null}
        {clearable ? (
          <AutocompleteClear
            aria-label={messages.clear}
            className="ok-press ok-focus-ring ok-hover relative me-(--ok-chip-room) inline-flex size-(--ok-input-clear) shrink-0 items-center justify-center rounded-inner text-muted-foreground transition-colors hover:text-foreground"
          >
            <Icon icon={CloseIcon} className="size-3.5" />
          </AutocompleteClear>
        ) : null}
        <AutocompleteContent
          anchor={box}
          align="start"
          sideOffset={6}
          className={cn(POPUP, POPUP_LOOK[variant])}
          data-variant={variant}
          aria-label={messages.expandingSearchResults}
        >
          <AutocompleteEmpty>
            {(state) =>
              status === "error" ? (
                <p role="alert" className="px-3 py-5 text-center text-sm text-destructive">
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
            {shownRecent ? (
              <AutocompleteGroup className="not-first:mt-1">
                <AutocompleteGroupLabel className="ok-text px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
                  {recentLabel ?? messages.expandingSearchRecent}
                </AutocompleteGroupLabel>
                {shownRecent.map((item) => (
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
    </Autocomplete>
  );
}
