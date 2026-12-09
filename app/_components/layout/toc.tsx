// SPDX-License-Identifier: Apache-2.0
"use client";

import { TextAlignLeftIcon } from "@hugeicons/core-free-icons";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

import { Icon } from "@/components/okui/icon";

import type { OutlineHeading } from "../../_lib/mdx";

// A heading counts as being read once it has passed this many pixels from the top of the viewport.
const READING_LINE = 110;

// The track: a thin line down the list that shifts across where a section nests, and over it a
// brighter stretch for the headings in view. Item positions are measured, so it follows wrapping.
const TRACK_WIDTH = 24;
const TRACK_X = { 2: 8.5, 3: 16.5 } as const;
const TRACK_INSET = 6;

function trackX(depth: number): number {
  return depth >= 3 ? TRACK_X[3] : TRACK_X[2];
}

// "On this page", with the heading that is being read marked. The list is rendered on the server;
// the marker and the track are added in the browser.
export function TableOfContents({
  label,
  headings: all,
}: {
  label: string;
  headings: OutlineHeading[];
}) {
  // A heading shown as a tab has no place of its own on the page, so it is not listed.
  const headings = useMemo(() => all.filter((heading) => !heading.tab), [all]);
  const [current, setCurrent] = useState<string | undefined>(headings[0]?.id);
  // The last heading that is still in view, so the bright stretch covers what is on screen.
  const [last, setLast] = useState<string | undefined>(headings[0]?.id);
  const [layout, setLayout] = useState<{ path: string; height: number; rows: Row[] } | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const line = useRef<SVGPathElement>(null);
  // The way the page last scrolled: the dot rides the end of the lit stretch going down and its
  // start going up, so it always leads the movement.
  const [down, setDown] = useState(true);
  // How far along the track the dot sits.
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);
    let frame = 0;
    let previous = window.scrollY;
    function update() {
      frame = 0;
      if (window.scrollY !== previous) {
        setDown(window.scrollY > previous);
        previous = window.scrollY;
      }
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      // The last heading above the reading line; at the very end the last heading, which may never
      // reach the line on a short last section.
      const passed = elements.filter(
        (element) => element.getBoundingClientRect().top <= READING_LINE,
      );
      const heading = atEnd ? elements.at(-1) : (passed.at(-1) ?? elements[0]);
      if (heading) setCurrent(heading.id);
      const visible = elements.filter(
        (element) => element.getBoundingClientRect().top < window.innerHeight - 40,
      );
      const end = atEnd ? elements.at(-1) : visible.at(-1);
      if (end) setLast(end.id);
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);

  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    function measure() {
      const items = [...ul!.querySelectorAll<HTMLElement>("li[data-depth]")];
      const rows = items.map((item, index) => ({
        id: headings[index]!.id,
        x: trackX(headings[index]!.depth),
        top: item.offsetTop + TRACK_INSET,
        bottom: item.offsetTop + item.offsetHeight - TRACK_INSET,
      }));
      let path = "";
      rows.forEach((row, index) => {
        if (index === 0) {
          path += `M${row.x} ${row.top} L${row.x} ${row.bottom}`;
          return;
        }
        const before = rows[index - 1]!;
        const middle = (before.bottom + row.top) / 2;
        path += ` C${before.x} ${middle} ${row.x} ${middle} ${row.x} ${row.top} L${row.x} ${row.bottom}`;
      });
      setLayout({ path, height: ul!.offsetHeight, rows });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ul);
    return () => observer.disconnect();
  }, [headings]);

  const track = layout && current ? stretch(layout.rows, current, last ?? current) : null;
  const dot = track ? (down ? track.to : track.from) : undefined;

  // The track runs down the page, so the length that reaches a height is found by bisection.
  useEffect(() => {
    const path = line.current;
    if (!path || dot === undefined) return;
    let low = 0;
    let high = path.getTotalLength();
    for (let step = 0; step < 24; step++) {
      const middle = (low + high) / 2;
      if (path.getPointAtLength(middle).y < dot) low = middle;
      else high = middle;
    }
    setDistance(high);
  }, [layout, dot]);

  return (
    <nav aria-label={label} className="toc">
      <p className="toc-title" aria-hidden="true">
        <Icon icon={TextAlignLeftIcon} size={16} />
        {label}
      </p>
      <ul ref={list}>
        {layout && track ? (
          <li
            className="toc-track"
            aria-hidden="true"
            style={
              {
                inlineSize: TRACK_WIDTH,
                blockSize: layout.height,
                "--track-top": `${track.from}px`,
                "--track-bottom": `${track.to}px`,
                "--offset-distance": `${distance}px`,
              } as CSSProperties
            }
          >
            <svg viewBox={`0 0 ${TRACK_WIDTH} ${layout.height}`}>
              <path ref={line} d={layout.path} className="toc-line" />
            </svg>
            <svg viewBox={`0 0 ${TRACK_WIDTH} ${layout.height}`} className="toc-active">
              <path d={layout.path} className="toc-line toc-line-active" />
            </svg>
            <span className="toc-dot" style={{ offsetPath: `path("${layout.path}")` }} />
          </li>
        ) : null}
        {headings.map((heading, index) => (
          <li
            key={heading.id}
            data-depth={heading.depth}
            data-active={track && index >= track.start && index <= track.end ? "" : undefined}
          >
            <a
              href={`#${heading.id}`}
              aria-current={heading.id === current ? "location" : undefined}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type Row = { id: string; x: number; top: number; bottom: number };

// The stretch of the track that covers the headings in view, from the one being read to the last
// one on screen.
function stretch(rows: Row[], current: string, last: string) {
  const start = rows.findIndex((row) => row.id === current);
  const end = Math.max(
    start,
    rows.findIndex((row) => row.id === last),
  );
  if (start < 0) return null;
  return { from: rows[start]!.top, to: rows[end]!.bottom, start, end };
}
