// SPDX-License-Identifier: Apache-2.0
"use client";

import { IntentLink as Link } from "./intent-link";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Input } from "@/components/okui/input";

import { filterItems, firstMatch, runsOf, type Hit } from "../../_lib/nav-filter";
import { DEFAULT_RADIUS, RADIUS_REM, usePreviewSettings } from "../../_lib/preview-settings";

export type SidebarPage = {
  type: "page";
  path: string;
  href: string;
  label: string;
  /** The names the filter reads: the title and the shorter sidebar name. */
  terms: string[];
  icon?: ReactNode;
  status?: { id: string; label: string };
  category?: { id: string; label: string };
  children: SidebarPage[];
};
export type SidebarSoon = { type: "soon"; id: string; label: string; terms: string[] };
export type SidebarEntry = SidebarPage | SidebarSoon;
export type SidebarGroup = { id: string; label: string; entries: SidebarEntry[] };

type Strings = {
  filterLabel: string;
  filterPlaceholder: string;
  filterEmpty: string;
  soon: string;
};

// Keeps what the filter needs from an entry: only pages have pages below them.
type Node = SidebarEntry & { children?: SidebarPage[] };

function PageItem({
  hit,
  current,
  target,
}: {
  hit: Hit<SidebarPage>;
  current?: string;
  /** Path of the page Enter goes to, while the field has text. */
  target?: string;
}) {
  const page = hit.item;
  return (
    <li>
      <Link
        href={page.href}
        aria-current={page.path === current ? "page" : undefined}
        data-match={hit.matched ? "" : undefined}
        data-first={page.path === target ? "" : undefined}
        className="ok-focus-ring"
      >
        <span className="sidebar-label">
          {page.icon}
          {page.label}
        </span>
        {page.status ? (
          <span className="badge" data-status={page.status.id}>
            {page.status.label}
          </span>
        ) : null}
      </Link>
      {hit.children.length > 0 ? (
        <ul className="sidebar-children">
          {hit.children.map((child) => (
            <PageItem key={child.item.path} hit={child} current={current} target={target} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function SubSection({
  heading,
  id,
  children,
}: {
  heading: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <li className="sidebar-section">
      <span id={id} className="sidebar-subhead">
        {heading}
      </span>
      <ul aria-labelledby={id}>{children}</ul>
    </li>
  );
}

// The nearest box that scrolls the list: the sidebar column, or the drawer.
function scrollerOf(element: Element | null) {
  return element?.closest<HTMLElement>(".docs-sidebar-scroll, .drawer") ?? null;
}

// The grouped navigation, with a field above it that filters it. Groups are native <details>, drawn
// open; they are controlled here so a filter can open the groups that hold a match and give each
// one its own state back when the field is cleared. The headings and the field are sticky (see
// `.sidebar-search`, `.sidebar-group summary` and `.sidebar-subhead` in globals.css).
export function SidebarList({
  groups,
  current,
  label,
  strings,
}: {
  groups: SidebarGroup[];
  current?: string;
  label: string;
  strings: Strings;
}) {
  const settings = usePreviewSettings();
  const ids = useId();
  const root = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  // The groups a reader closed. While filtering they have their own set, thrown away whenever the
  // query changes, so the list shows its matches and a closed group is the reader's choice again.
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const [filterClosed, setFilterClosed] = useState<ReadonlySet<string>>(new Set());

  const filtering = query.trim() !== "";
  const shown = useMemo(
    () =>
      groups
        .map((group) => ({ group, hits: filterItems(group.entries as Node[], query) }))
        .filter(({ hits }) => hits.length > 0),
    [groups, query],
  );

  // A new page starts with a whole list: the reader chose where to go.
  const seen = useRef(current);
  useEffect(() => {
    if (seen.current === current) return;
    seen.current = current;
    setQuery("");
  }, [current]);

  // The scroll position of the list is stored by ScrollKeeper and put back on the next page. A
  // filter shortens the list and the browser clamps the position, which must not be stored, so the
  // list says it is filtering, and the position from before is put back when the field is cleared.
  const before = useRef(0);
  const wasFiltering = useRef(false);
  useLayoutEffect(() => {
    const scroller = scrollerOf(root.current);
    if (scroller && filtering !== wasFiltering.current) {
      scroller.scrollTop = filtering ? 0 : before.current;
    }
    wasFiltering.current = filtering;
  }, [filtering]);

  function change(value: string) {
    // The position is read here, before the list is shortened and the browser moves it.
    if (!filtering && value.trim() !== "")
      before.current = scrollerOf(root.current)?.scrollTop ?? 0;
    setQuery(value);
    setFilterClosed(new Set());
  }

  function toggle(id: string) {
    const set = filtering ? setFilterClosed : setClosed;
    set((value) => {
      const next = new Set(value);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  function firstLink() {
    return root.current?.querySelector<HTMLAnchorElement>("a[data-match]") ?? null;
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && query !== "") {
      // The field is cleared first; the drawer, if this is one, stays open until the next Escape.
      event.preventDefault();
      event.stopPropagation();
      change("");
    } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      const link = firstLink();
      if (link) {
        event.preventDefault();
        link.click();
      }
    } else if (event.key === "ArrowDown") {
      const link = firstLink() ?? root.current?.querySelector<HTMLAnchorElement>("nav a");
      if (link) {
        event.preventDefault();
        link.focus();
      }
    }
  }

  const empty = filtering && shown.length === 0;
  // The first page that matches is where Enter goes; it is marked while the field has text.
  const target = filtering ? firstMatch(shown.flatMap(({ hits }) => hits)) : undefined;

  return (
    <div ref={root} className="sidebar" data-filtering={filtering ? "" : undefined}>
      {/* The field is always bare, whatever the preview settings say: no fill and no edge, so it reads as
          part of the list's header. It keeps the shape and radius of the settings, as the header does,
          and its magnifier turns to full contrast while the field has focus (see `.sidebar-search`). */}
      <div
        role="search"
        className="sidebar-search"
        data-pv="shape radius"
        data-ok-shape={settings.shape}
        suppressHydrationWarning
        style={
          settings.radius === DEFAULT_RADIUS
            ? undefined
            : ({ "--ok-radius": `${RADIUS_REM[settings.radius]}rem` } as CSSProperties)
        }
      >
        <Input
          type="search"
          fullWidth
          clearable
          variant="bare"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-label={strings.filterLabel}
          placeholder={strings.filterPlaceholder}
          value={query}
          onChange={(event) => change(event.target.value)}
          onKeyDown={onKeyDown}
        />
      </div>
      <p role="status" className="sidebar-empty" hidden={!empty}>
        {empty ? `${strings.filterEmpty} “${query.trim()}”` : null}
      </p>
      <nav
        aria-label={label}
        className="sidebar-nav"
        hidden={empty}
        data-pv="shape radius"
        data-ok-shape={settings.shape}
        suppressHydrationWarning
        style={
          settings.radius === DEFAULT_RADIUS
            ? undefined
            : ({ "--ok-radius": `${RADIUS_REM[settings.radius]}rem` } as CSSProperties)
        }
      >
        {shown.map(({ group, hits }) => (
          <details
            key={group.id}
            open={!(filtering ? filterClosed : closed).has(group.id)}
            className="sidebar-group"
          >
            <summary
              onClick={(event) => {
                // The group is open or closed by the state above, which the filter can also set.
                event.preventDefault();
                toggle(group.id);
              }}
            >
              {group.label}
            </summary>
            <ul>
              {runsOf(hits, (hit) =>
                hit.item.type === "page" ? hit.item.category?.id : undefined,
              ).map((run, index) => {
                const items = run.entries.map((hit) =>
                  hit.item.type === "page" ? (
                    <PageItem
                      key={hit.item.path}
                      hit={hit as Hit<SidebarPage>}
                      current={current}
                      target={target?.type === "page" ? target.path : undefined}
                    />
                  ) : (
                    <li key={hit.item.id}>
                      <span aria-disabled="true" className="sidebar-soon">
                        {hit.item.label}
                        <span className="badge">{strings.soon}</span>
                      </span>
                    </li>
                  ),
                );
                const head = run.entries[0]?.item;
                return run.category && head?.type === "page" && head.category ? (
                  <SubSection
                    key={`${run.category}-${index}`}
                    id={`${ids}-${group.id}-${run.category}`}
                    heading={head.category.label}
                  >
                    {items}
                  </SubSection>
                ) : (
                  items
                );
              })}
            </ul>
          </details>
        ))}
      </nav>
    </div>
  );
}
