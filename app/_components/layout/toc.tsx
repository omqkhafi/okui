// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useState } from "react";

import type { OutlineHeading } from "../../_lib/mdx";

// A heading counts as being read once it has passed this many pixels from the top of the viewport.
const READING_LINE = 110;

// "On this page", with the heading that is being read marked. The list is rendered on the server;
// this only adds the marker.
export function TableOfContents({
  label,
  headings,
}: {
  label: string;
  headings: OutlineHeading[];
}) {
  const [current, setCurrent] = useState<string | undefined>(headings[0]?.id);

  useEffect(() => {
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);
    let frame = 0;
    function update() {
      frame = 0;
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      // The last heading above the reading line; at the very end the last heading, which may never
      // reach the line on a short last section.
      const passed = elements.filter(
        (element) => element.getBoundingClientRect().top <= READING_LINE,
      );
      const heading = atEnd ? elements.at(-1) : (passed.at(-1) ?? elements[0]);
      if (heading) setCurrent(heading.id);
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

  return (
    <nav aria-label={label} className="toc">
      <p className="toc-title" aria-hidden="true">
        {label}
      </p>
      <ul>
        {headings.map((heading) => (
          <li key={heading.id} data-depth={heading.depth}>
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
