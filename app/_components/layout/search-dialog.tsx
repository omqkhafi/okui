// SPDX-License-Identifier: Apache-2.0
"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { Icon } from "@/components/okui/icon";

import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { searchEntries, type SearchEntry } from "../../_lib/search-match";
import { OPEN_EVENT, SEARCH_SHORTCUT } from "./search";

type Load = { state: "idle" | "loading" | "failed" } | { state: "ready"; entries: SearchEntry[] };

export function SearchDialog({
  locale,
  openOnMount = false,
}: {
  locale: Locale;
  openOnMount?: boolean;
}) {
  const m = siteMessages[locale];
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [load, setLoad] = useState<Load>({ state: "idle" });

  const results = useMemo(() => {
    if (load.state !== "ready") return [];
    return query.trim()
      ? searchEntries(load.entries, query)
      : load.entries.filter((entry) => !entry.heading).slice(0, 8);
  }, [load, query]);

  // Opens the palette and, the first time, fetches the index.
  const open = useRef(() => {});
  useEffect(() => {
    open.current = () => {
      if (dialog.current?.open) return;
      dialog.current?.showModal();
      input.current?.focus();
      if (load.state === "idle") {
        setLoad({ state: "loading" });
        fetch(`/${locale}/search-index.json`)
          .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
          .then((entries: SearchEntry[]) => setLoad({ state: "ready", entries }))
          .catch(() => setLoad({ state: "failed" }));
      }
    };
  });

  useEffect(() => {
    const run = () => open.current();
    window.addEventListener(OPEN_EVENT, run);
    if (openOnMount) run();
    return () => window.removeEventListener(OPEN_EVENT, run);
  }, [openOnMount]);
  // The keys open it from the page. A modal pauses the page's shortcuts, so while it is open the
  // same keys belong to it, which only keeps the browser from taking them (Ctrl+K focuses the
  // address bar in some browsers).
  useShortcut(SEARCH_SHORTCUT, () => open.current());
  useShortcut(SEARCH_SHORTCUT, () => open.current(), { layer: dialog });

  function go(entry: SearchEntry | undefined) {
    if (!entry) return;
    dialog.current?.close();
    router.push(entry.url);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((value) => (value + step + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(results[active]);
    }
  }

  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;
  const message =
    load.state === "failed"
      ? m.searchFailed
      : load.state === "loading"
        ? m.searchLoading
        : query.trim() && results.length === 0
          ? `${m.searchEmpty} “${query.trim()}”`
          : results.length > 0
            ? `${results.length} ${m.searchCount}`
            : "";

  return (
    <dialog
      ref={dialog}
      aria-label={m.searchLabel}
      className="palette"
      onClose={() => {
        setQuery("");
        setActive(0);
      }}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === dialog.current) dialog.current?.close();
      }}
    >
      <div className="palette-box">
        <div className="palette-field">
          <Icon icon={Search01Icon} />
          <input
            ref={input}
            type="search"
            role="combobox"
            aria-label={m.searchLabel}
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={results.length > 0 ? optionId(active) : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            placeholder={m.searchPlaceholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
          <button
            type="button"
            className="kbd ok-focus-ring"
            onClick={() => dialog.current?.close()}
          >
            <span aria-hidden="true">Esc</span>
            <span className="sr-only">{m.closeSearch}</span>
          </button>
        </div>
        <ul id={listId} role="listbox" aria-label={m.searchResults} className="palette-list">
          {results.map((entry, index) => (
            <li
              key={entry.url}
              id={optionId(index)}
              role="option"
              aria-selected={index === active}
              onPointerMove={() => setActive(index)}
              onClick={() => go(entry)}
            >
              <span className="palette-title">
                {entry.heading ? <span aria-hidden="true">#</span> : null}
                {entry.heading ?? entry.title}
              </span>
              <span className="palette-meta">
                {entry.heading ? `${entry.title} · ${entry.group}` : entry.group}
              </span>
            </li>
          ))}
        </ul>
        <p role="status" className={results.length === 0 ? "palette-note" : "sr-only"}>
          {message || m.searchHint}
        </p>
      </div>
    </dialog>
  );
}
