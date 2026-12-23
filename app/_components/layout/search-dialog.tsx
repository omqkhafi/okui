// SPDX-License-Identifier: Apache-2.0
"use client";

import { useShortcut } from "@ui-sdk/react/shortcuts";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandItemText,
  CommandList,
} from "@/components/okui/command";
import { DialogClose } from "@/components/okui/dialog";
import { Icon } from "../site-icon";
import { Kbd } from "@/components/okui/kbd";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { FileIcon } from "@/lib/okui/icons/file";
import { Heading2Icon } from "@/lib/okui/icons/heading-2";

import { localePath, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import {
  groupEntries,
  markWords,
  searchEntries,
  type SearchEntry,
  type SearchGroup,
} from "../../_lib/search-match";
import { IntentLink } from "./intent-link";
import { OPEN_EVENT, SEARCH_KEYS, SEARCH_SHORTCUT } from "./search";

type Load = { state: "idle" | "failed" } | { state: "ready"; entries: SearchEntry[] };

// With nothing typed the palette is a map of the site rather than an arbitrary list: the pages a
// reader looks for first, then the parts the docs are made of, and the pages this reader opened
// from here before.
const SUGGESTED = ["/docs/installation", "/docs/components", "/create", "/icons"];
const SECTIONS = ["/docs", "/docs/foundation", "/docs/themes", "/colors"];

// One list for each language: an address of the other one is not a page of this index.
const recentKey = (locale: Locale) => `okui:search-recent:${locale}`;
const RECENT_MAX = 4;

function readRecent(locale: Locale): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(recentKey(locale)) ?? "[]");
    return Array.isArray(stored)
      ? stored.filter((url): url is string => typeof url === "string")
      : [];
  } catch {
    return [];
  }
}

function writeRecent(locale: Locale, url: string) {
  try {
    const next = [url, ...readRecent(locale).filter((item) => item !== url)].slice(0, RECENT_MAX);
    localStorage.setItem(recentKey(locale), JSON.stringify(next));
  } catch {
    // Storage can be off: the list is a convenience.
  }
}

function Marked({ text, query }: { text: string; query: string }) {
  return markWords(text, query).map((piece, index) =>
    piece.match ? <mark key={index}>{piece.text}</mark> : piece.text,
  );
}

// One result: the page, and under it the heading the search matched or, for the page itself, what
// it is about. The row is a link, so the address is real and a click with a modifier key works.
function Result({
  entry,
  query,
  icon,
  detail,
}: {
  entry: SearchEntry;
  query: string;
  icon: typeof FileIcon;
  detail?: ReactNode;
}) {
  return (
    <CommandItem
      value={entry.url}
      label={entry.title}
      render={<IntentLink href={entry.url} />}
      className="items-start py-2"
    >
      <CommandItemIcon className="mt-0.5">
        <Icon icon={icon} />
      </CommandItemIcon>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <CommandItemText className="flex-none">
          {({ segments }) => {
            const whole = segments.map((segment) => segment.text).join("");
            return <Marked text={whole} query={query} />;
          }}
        </CommandItemText>
        {detail ? (
          <span className="truncate text-xs text-muted-foreground [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-foreground">
            {detail}
          </span>
        ) : null}
      </span>
    </CommandItem>
  );
}

function resultOf(entry: SearchEntry, query: string, key: string) {
  return (
    <Result
      key={key}
      entry={entry}
      query={query}
      icon={entry.heading ? Heading2Icon : FileIcon}
      detail={
        entry.heading ? (
          <Marked text={entry.heading} query={query} />
        ) : entry.keywords ? (
          <Marked text={entry.keywords} query={query} />
        ) : null
      }
    />
  );
}

export function SearchDialog({
  locale,
  openOnMount = false,
}: {
  locale: Locale;
  openOnMount?: boolean;
}) {
  const m = siteMessages[locale];
  // The dialog is loaded by the first thing that opens it, which asks for it open on mount.
  const [open, setOpen] = useState(openOnMount);
  const [query, setQuery] = useState("");
  const [load, setLoad] = useState<Load>({ state: "idle" });
  const [recent, setRecent] = useState<string[]>(() => (openOnMount ? readRecent(locale) : []));
  const requested = useRef(false);

  const show = useCallback(() => {
    setRecent(readRecent(locale));
    setOpen(true);
  }, [locale]);

  // The index is fetched the first time the palette opens, not before. Until it is here the palette
  // is loading, which is what an index that has not been asked for yet means while it is open.
  useEffect(() => {
    if (!open || requested.current) return;
    requested.current = true;
    fetch(`/${locale}/search-index.json`)
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((entries: SearchEntry[]) => setLoad({ state: "ready", entries }))
      .catch(() => setLoad({ state: "failed" }));
  }, [open, locale]);
  const loading = open && load.state === "idle";

  // Any button can open it.
  useEffect(() => {
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, [show]);

  // Cmd or Ctrl+K opens and closes it: the dialog's own `shortcut`, which also registers the keys
  // for the open panel, so the browser's own use of them never gets through. A slash opens it
  // from the page and, like any plain key, stays typing while focus is in a field.
  useShortcut(SEARCH_KEYS.slash, show, { when: () => !open });

  const trimmed = query.trim();
  const groups = useMemo<SearchGroup[]>(() => {
    if (load.state !== "ready") return [];
    const entries = load.entries;
    if (trimmed) return groupEntries(searchEntries(entries, trimmed, 40));
    const pick = (paths: string[]) =>
      paths
        .map((path) => entries.find((entry) => entry.url === localePath(locale, path)))
        .filter((entry): entry is SearchEntry => entry !== undefined);
    const visited = recent
      .map((url) => entries.find((entry) => entry.url === url))
      .filter((entry): entry is SearchEntry => entry !== undefined);
    return [
      { label: m.searchRecent, entries: visited },
      { label: m.searchSuggested, entries: pick(SUGGESTED) },
      { label: m.searchSections, entries: pick(SECTIONS) },
    ].filter((group) => group.entries.length > 0);
  }, [load, trimmed, recent, locale, m]);

  return (
    <CommandDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
      shortcut={SEARCH_SHORTCUT}
      title={m.searchLabel}
      description={m.searchHint}
      className="max-w-xl"
      query={query}
      onQueryChange={setQuery}
      filter={false}
      status={loading ? "loading" : load.state === "failed" ? "error" : undefined}
      onAction={(value) => writeRecent(locale, String(value))}
    >
      <CommandInput aria-label={m.searchLabel} placeholder={m.searchPlaceholder} />
      <CommandEmpty>
        {({ empty, loading: busy }: { empty: boolean; loading: boolean }) =>
          !empty ? null : load.state === "failed" ? (
            m.searchFailed
          ) : busy ? (
            m.searchLoading
          ) : trimmed ? (
            <>
              <span className="block text-foreground">
                {m.searchEmpty} “{trimmed}”
              </span>
              <span className="mt-1 block">{m.searchEmptyHint}</span>
            </>
          ) : null
        }
      </CommandEmpty>
      <CommandList>
        {groups.map((group) => (
          <CommandGroup key={group.label}>
            <CommandGroupLabel>{group.label}</CommandGroupLabel>
            {group.entries.map((entry) =>
              trimmed ? (
                resultOf(entry, trimmed, entry.url)
              ) : (
                <Result
                  key={entry.url}
                  entry={entry}
                  query=""
                  icon={group.label === m.searchRecent ? ClockIcon : FileIcon}
                  detail={entry.heading ?? entry.keywords}
                />
              ),
            )}
          </CommandGroup>
        ))}
      </CommandList>
      {/* The keys are for the eye: the dialog's description says them aloud. The one control is
          the Escape cap, a button, for a pointer or a finger. */}
      <CommandFooter>
        <span aria-hidden="true" className="inline-flex items-center gap-1.5">
          <Kbd keys="ArrowUp" size="sm" variant="soft" decorative />
          <Kbd keys="ArrowDown" size="sm" variant="soft" decorative />
          {m.searchKeyMove}
        </span>
        <span aria-hidden="true" className="inline-flex items-center gap-1.5">
          <Kbd keys="Enter" size="sm" variant="soft" decorative />
          {m.searchKeyOpen}
        </span>
        <span className="inline-flex items-center gap-1.5">
          {/* The key is a hint beside the button: inside it, its text would not be in the name. */}
          <Kbd keys="Escape" size="sm" variant="soft" decorative />
          <DialogClose
            aria-label={m.closeSearch}
            className="ok-focus-ring -mx-1 rounded-(--ok-radius-control-xs) px-1 py-0.5 text-xs text-muted-foreground hover:text-foreground"
          >
            {m.searchKeyClose}
          </DialogClose>
        </span>
        <span aria-hidden="true" className="ms-auto hidden items-center gap-1.5 sm:inline-flex">
          <Kbd keys={SEARCH_SHORTCUT} size="sm" variant="soft" decorative />
          {m.searchKeyToggle}
        </span>
      </CommandFooter>
    </CommandDialog>
  );
}
