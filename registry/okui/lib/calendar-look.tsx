// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type CalendarSize = "sm" | "default" | "lg";

// The side of a day and of a weekday column. A day is a square, so a stretch of days in a range
// meets at the edges with no gap.
// `row` is a day of a calendar that fills its width: only the height is set. Written out in full,
// since Tailwind finds classes by reading the source.
const SIZE: Record<CalendarSize, { day: string; row: string; head: string }> = {
  sm: { day: "size-9 text-[0.8rem]", row: "h-9 text-[0.8rem]", head: "w-9" },
  default: { day: "size-11 text-sm", row: "h-11 text-sm", head: "w-11" },
  lg: { day: "size-12 text-base", row: "h-12 text-base", head: "w-12" },
};

// What a day shows of its state, in the marks both calendars put on it: today has a dot under its
// number, in the color of the text so it shows on a chosen day too; a day of a neighbouring month
// is dim; a day that cannot be chosen is dimmer. Written out in full, since Tailwind finds classes
// by reading the source.
const MARKS = [
  "data-today:font-semibold data-today:after:absolute data-today:after:inset-x-0 data-today:after:bottom-1 data-today:after:mx-auto data-today:after:size-1 data-today:after:rounded-full data-today:after:bg-current data-today:after:content-['']",
  "data-outside:text-muted-foreground/50",
  "data-disabled:cursor-not-allowed data-disabled:opacity-30 data-disabled:hover:bg-transparent",
].join(" ");

// A chosen day. With a glide the fill belongs to the circle that moves between days, so the day
// keeps only its text color; until that circle is measured, in the server's markup and on the
// first paint, the day carries the fill itself so it never shows white on nothing.
const SELECTED_GLIDE = [
  "data-selected:text-primary-foreground data-selected:hover:text-primary-foreground",
  "not-in-data-glide:data-selected:bg-primary not-in-data-glide:data-selected:hover:bg-primary",
  "in-data-glide:data-selected:hover:bg-transparent",
].join(" ");

const SELECTED_FILL =
  "data-selected:bg-primary data-selected:text-primary-foreground data-selected:hover:bg-primary data-selected:hover:text-primary-foreground";

const dayMarks = (glide: boolean) => cn(MARKS, glide ? SELECTED_GLIDE : SELECTED_FILL);

type Box = { x: number; y: number; side: number };

/**
 * The container of the weeks. While `enabled`, one circle sits under the chosen day and glides to
 * the next one when another is chosen, found by the `data-selected` mark of the day, so it works
 * for the calendars of UI SDK and of DayPicker alike. A chosen day that is not on the page leaves
 * it hidden, and it comes back where the day is, without gliding there.
 */
function SelectionGlide({
  enabled,
  className,
  children,
}: {
  enabled: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const root = React.useRef<HTMLDivElement | null>(null);
  const [box, setBox] = React.useState<Box | null>(null);
  const [glides, setGlides] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const last = React.useRef<Box | null>(null);

  React.useEffect(() => {
    const element = root.current;
    if (!enabled || !element) {
      last.current = null;
      setBox(null);
      setReady(false);
      return;
    }
    // Distances run from the start edge of the box, whichever side that is in the page direction.
    const measure = (animate: boolean) => {
      const cells = [...element.querySelectorAll<HTMLElement>("[data-selected]")];
      const cell = cells.find((item) => !item.hasAttribute("data-outside")) ?? cells[0];
      let next: Box | null = null;
      if (cell) {
        const area = element.getBoundingClientRect();
        const rect = cell.getBoundingClientRect();
        const rtl = getComputedStyle(element).direction === "rtl";
        const side = Math.min(rect.width, rect.height);
        const start = rtl ? area.right - rect.right : rect.left - area.left;
        next = {
          x: (rtl ? -1 : 1) * (start + (rect.width - side) / 2 - element.clientLeft),
          y: rect.top - area.top - element.clientTop + (rect.height - side) / 2,
          side,
        };
      }
      const before = last.current;
      const same =
        before === next ||
        (before && next && before.x === next.x && before.y === next.y && before.side === next.side);
      if (same) return;
      setGlides(animate && before !== null && next !== null);
      last.current = next;
      setBox(next);
    };
    measure(false);
    setReady(true);
    const mutations = new MutationObserver(() => measure(true));
    mutations.observe(element, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-selected", "data-outside"],
    });
    const sizes = new ResizeObserver(() => measure(false));
    sizes.observe(element);
    return () => {
      mutations.disconnect();
      sizes.disconnect();
    };
  }, [enabled]);

  return (
    <div
      ref={root}
      data-glide={enabled && ready ? "" : undefined}
      className={cn("relative", className)}
    >
      {enabled ? (
        <span
          aria-hidden="true"
          data-slot="calendar-glide"
          className={cn(
            "pointer-events-none absolute top-0 rounded-(--ok-radius-control-lg) bg-primary opacity-0",
            box && "opacity-100",
            glides &&
              "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
          )}
          style={{
            insetInlineStart: 0,
            width: box?.side ?? 0,
            height: box?.side ?? 0,
            transform: box ? `translate(${box.x}px, ${box.y}px)` : undefined,
          }}
        />
      ) : null}
      {children}
    </div>
  );
}

export { SIZE, SelectionGlide, dayMarks };
export type { CalendarSize };
