// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useRef, useState } from "react";

import { toOklchString } from "../../_lib/color";
import { capital } from "../../_lib/colors-page";
import type { SiteMessages } from "../../_lib/messages";
import { PALETTE_GROUPS, paletteScale } from "../../_lib/palettes";

type Messages = SiteMessages["colorsPage"];

/**
 * Every family, one press from its palette, as one row inside the toolbar that scrolls on its own
 * and keeps the family in view marked and in the middle. The families are plain links to `#blue`
 * and the like, so it works without the script, which only marks the current one.
 */
export function ColorsJump({ m }: { m: Messages }) {
  const [active, setActive] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("[data-palette]")];
    let frame = 0;
    // The family in view is in the last row whose top has passed a line a little below the header.
    // Two palettes share a row, so the one asked for by the address, or else the first, is marked.
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let top = -Infinity;
      let current: string | null = null;
      const asked = decodeURIComponent(window.location.hash.slice(1));
      for (const section of sections) {
        const edge = section.getBoundingClientRect().top;
        if (edge > line) break;
        if (edge > top + 1) {
          top = edge;
          current = section.dataset.palette ?? null;
        } else if (section.dataset.palette === asked && edge > top - 1) {
          current = asked;
        }
      }
      setActive(current);
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, []);

  // Keep the marked link inside the row, without moving the page.
  useEffect(() => {
    const box = list.current;
    const link = active ? box?.querySelector<HTMLElement>(`[data-name="${active}"]`) : null;
    if (!box || !link || box.scrollWidth <= box.clientWidth + 1) return;
    const rtl = getComputedStyle(box).direction === "rtl";
    const left = link.offsetLeft - box.clientWidth / 2 + link.clientWidth / 2;
    box.scrollTo({ left: rtl ? -left : left, behavior: "auto" });
  }, [active]);

  return (
    <nav className="colors-jump" aria-label={m.jump}>
      <div ref={list} className="colors-jump-scroll">
        {PALETTE_GROUPS.map(({ group, names }) => (
          <ul key={group} className="colors-jump-group" aria-label={m.groups[group]}>
            {names.map((name) => (
              <li key={name}>
                <a
                  href={`#${name}`}
                  data-name={name}
                  aria-current={active === name ? "location" : undefined}
                  className="colors-jump-link ok-focus-ring ok-hover"
                >
                  <span
                    aria-hidden="true"
                    className="colors-jump-dot"
                    style={{ backgroundColor: toOklchString(paletteScale(name)[500]) }}
                  />
                  {capital(name)}
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </nav>
  );
}
