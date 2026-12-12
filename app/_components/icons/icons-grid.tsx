// SPDX-License-Identifier: Apache-2.0
"use client";

// The icons, grouped by category. Only the rows near the screen are in the document, so the page
// stays quick with the whole set in it. It is one grid with one tab stop: the arrow keys move
// between icons (swapped in RTL), Home and End go to the ends of a row, or with Ctrl of the set,
// and Page Up and Page Down move a screen at a time.
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import { Icon } from "@/components/okui/icon";
import type { IconFamily, IconVariant } from "@/lib/okui/icon-render";

import { iconGroupName } from "../../_lib/icon-items";
import { iconCount, iconData, type SetCategory, type SetIcon } from "../../_lib/icons-view";
import type { Locale } from "../../_lib/locale";
import { fill } from "../../_lib/colors-page";
import { INSTALL_COMMAND, installToken } from "../../_lib/site";
import { CopyButton } from "../copy-button";
import type { IconsMessages } from "./icons-toolbar";

const GAP = 8;
const CATEGORY_HEIGHT = 56;
const GROUP_HEIGHT = 44;
/** How far above and below the screen rows are kept, in pixels. */
const OVERSCAN = 400;

type Head = {
  kind: "category" | "group";
  key: string;
  title: string;
  count: number;
  /** The subcategory whose install command the row copies. */
  install?: string;
};
type Row = Head | { kind: "icons"; key: string; names: string[] };

/** The rows of the grid: a heading for each category, one for each of its groups, then the icons. */
export function gridRows(
  categories: readonly SetCategory[],
  columns: number,
  locale: Locale,
): Row[] {
  const rows: Row[] = [];
  for (const category of categories) {
    const [first] = category.subcategories;
    // A category of one group needs no second heading: its own row installs the group.
    const only = category.subcategories.length === 1 ? first : undefined;
    rows.push({
      kind: "category",
      key: category.id,
      title: category.name[locale],
      count: iconCount([category]),
      install: only?.id,
    });
    for (const sub of category.subcategories) {
      if (!only) {
        rows.push({
          kind: "group",
          key: `${category.id}/${sub.id}`,
          title: sub.name[locale],
          count: sub.icons.length,
          install: sub.id,
        });
      }
      for (let at = 0; at < sub.icons.length; at += columns) {
        rows.push({
          kind: "icons",
          key: `${sub.id}/${sub.icons[at]}`,
          names: sub.icons.slice(at, at + columns),
        });
      }
    }
  }
  return rows;
}

/** The last row that starts at or before `offset`. */
function rowAt(offsets: readonly number[], offset: number): number {
  let low = 0;
  let high = offsets.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (offsets[middle]! <= offset) low = middle;
    else high = middle - 1;
  }
  return low;
}

const Cell = memo(function Cell({
  name,
  icon,
  family,
  variant,
  selected,
  active,
  pick,
}: {
  name: string;
  icon: SetIcon;
  family: IconFamily;
  variant: IconVariant;
  selected: boolean;
  active: boolean;
  pick: (name: string) => void;
}) {
  return (
    <div role="gridcell" aria-selected={selected} className="icons-cell">
      <button
        type="button"
        data-icon={name}
        tabIndex={active ? 0 : -1}
        onClick={() => pick(name)}
        className="icons-button ok-focus-ring ok-hover"
      >
        <Icon
          icon={iconData(name, icon)}
          family={family}
          variant={variant}
          className="icons-glyph"
        />
        <span dir="ltr" className="icons-name">
          {name}
        </span>
      </button>
    </div>
  );
});

export const IconsGrid = memo(function IconsGrid({
  categories,
  icons,
  family,
  variant,
  size,
  selected,
  pick,
  locale,
  m,
}: {
  categories: readonly SetCategory[];
  icons: Record<string, SetIcon>;
  family: IconFamily;
  variant: IconVariant;
  size: number;
  selected: string;
  pick: (name: string) => void;
  locale: Locale;
  m: IconsMessages;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [range, setRange] = useState<[number, number]>([0, 0]);
  const [active, setActive] = useState("");
  const focusNext = useRef(false);

  const cellWidth = Math.max(96, size + 48);
  const cellHeight = Math.max(92, size + 60);
  const columns = width ? Math.max(2, Math.floor((width + GAP) / (cellWidth + GAP))) : 0;

  const rows = useMemo(
    () => (columns ? gridRows(categories, columns, locale) : []),
    [categories, columns, locale],
  );
  const { offsets, total } = useMemo(() => {
    let at = 0;
    const starts = rows.map((row) => {
      const start = at;
      at +=
        row.kind === "icons"
          ? cellHeight + GAP
          : row.kind === "category"
            ? CATEGORY_HEIGHT
            : GROUP_HEIGHT;
      return start;
    });
    return { offsets: starts, total: at };
  }, [rows, cellHeight]);
  // The rows that hold icons, and where each icon is among them, for the keys.
  const { lines, places } = useMemo(() => {
    const held: { row: number; names: string[] }[] = [];
    const found = new Map<string, { line: number; row: number; column: number }>();
    rows.forEach((row, index) => {
      if (row.kind !== "icons") return;
      row.names.forEach((name, column) =>
        found.set(name, { line: held.length, row: index, column }),
      );
      held.push({ row: index, names: row.names });
    });
    return { lines: held, places: found };
  }, [rows]);

  const current = places.has(active)
    ? active
    : places.has(selected)
      ? selected
      : (lines[0]?.names[0] ?? "");

  useLayoutEffect(() => {
    const node = grid.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const node = grid.current;
      if (!node || offsets.length === 0) return;
      const top = -node.getBoundingClientRect().top;
      const first = rowAt(offsets, top - OVERSCAN);
      const last = rowAt(offsets, top + window.innerHeight + OVERSCAN);
      setRange((now) => (now[0] === first && now[1] === last ? now : [first, last]));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [offsets]);

  // After a key moved the focus: the row is in the document by now.
  useLayoutEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    const button = grid.current?.querySelector<HTMLElement>(`[data-icon="${current}"]`);
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: "nearest" });
  }, [current]);

  const move = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const name = (event.target as HTMLElement).dataset.icon;
      const place = name ? places.get(name) : undefined;
      if (!place) return;
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const { line } = place;
      const namesOf = (at: number) => lines[Math.min(lines.length - 1, Math.max(0, at))]!.names;
      const inLine = (at: number, column: number) => {
        const names = namesOf(at);
        return names[Math.min(column, names.length - 1)]!;
      };
      const step = (by: number) => {
        const column = place.column + by;
        const names = namesOf(line);
        if (column >= 0 && column < names.length) return names[column]!;
        const next = lines[line + by]?.names;
        if (!next) return name!;
        return by > 0 ? next[0]! : next.at(-1)!;
      };
      const page = Math.max(1, Math.floor(window.innerHeight / (cellHeight + GAP)) - 2);
      let to: string;
      if (event.key === "ArrowRight") to = step(rtl ? -1 : 1);
      else if (event.key === "ArrowLeft") to = step(rtl ? 1 : -1);
      else if (event.key === "ArrowDown") to = inLine(line + 1, place.column);
      else if (event.key === "ArrowUp") to = inLine(line - 1, place.column);
      else if (event.key === "PageDown") to = inLine(line + page, place.column);
      else if (event.key === "PageUp") to = inLine(line - page, place.column);
      else if (event.key === "Home") to = inLine(event.ctrlKey ? 0 : line, 0);
      else if (event.key === "End") {
        to = event.ctrlKey ? inLine(lines.length - 1, columns - 1) : inLine(line, columns - 1);
      } else return;
      event.preventDefault();
      if (to === name) return;
      focusNext.current = true;
      setActive(to);
    },
    [places, lines, cellHeight, columns],
  );

  const choose = useCallback(
    (name: string) => {
      setActive(name);
      pick(name);
    },
    [pick],
  );

  // The rows near the screen, and the row of the tab stop wherever it is.
  const shown = new Set<number>();
  for (let index = range[0]; index <= Math.min(range[1], rows.length - 1); index++)
    shown.add(index);
  const held = places.get(current)?.row;
  if (held !== undefined) shown.add(held);

  return (
    <div
      ref={grid}
      role="grid"
      aria-label={m.list}
      aria-rowcount={rows.length}
      onKeyDown={move}
      className="icons-grid"
      style={{ blockSize: total }}
    >
      {[...shown]
        .sort((a, b) => a - b)
        .map((index) => {
          const row = rows[index];
          if (!row) return null;
          const at = { insetBlockStart: offsets[index] };
          if (row.kind !== "icons") {
            const Title = row.kind === "category" ? "h2" : "h3";
            return (
              <div
                key={row.key}
                role="row"
                aria-rowindex={index + 1}
                className="icons-head"
                data-level={row.kind}
                style={{
                  ...at,
                  blockSize: row.kind === "category" ? CATEGORY_HEIGHT : GROUP_HEIGHT,
                }}
              >
                <div role="gridcell" aria-colspan={columns}>
                  <Title>
                    {row.title} <span className="icons-head-count">{row.count}</span>
                  </Title>
                  {row.install ? (
                    <CopyButton
                      text={`${INSTALL_COMMAND} ${installToken(iconGroupName(row.install))}`}
                      label={fill(m.copyGroup, { group: row.title })}
                      done={m.groupCopied}
                      failed={m.copyFailed}
                      className="size-8! min-h-8!"
                    />
                  ) : null}
                </div>
              </div>
            );
          }
          return (
            <div
              key={row.key}
              role="row"
              aria-rowindex={index + 1}
              className="icons-row"
              style={{
                ...at,
                blockSize: cellHeight,
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              }}
            >
              {row.names.map((name) => (
                <Cell
                  key={name}
                  name={name}
                  icon={icons[name]!}
                  family={family}
                  variant={variant}
                  selected={name === selected}
                  active={name === current}
                  pick={choose}
                />
              ))}
            </div>
          );
        })}
    </div>
  );
});
