// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useRef, type ReactNode } from "react";

const KEY = "ok-sidebar-scroll";

// The sidebar is drawn again for each page, so its scroll position is stored and put back. On the
// first visit the current page is scrolled into view instead.
export function ScrollKeeper({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const saved = Number(sessionStorage.getItem(KEY));
    if (saved > 0) element.scrollTop = saved;
    else element.querySelector("[aria-current=page]")?.scrollIntoView({ block: "center" });
    // While the list is filtered it is shorter, and the browser moves the position to fit it. That
    // is not where the reader was, so it is not stored; the list puts the old one back.
    const save = () => {
      if (element.querySelector("[data-filtering]")) return;
      sessionStorage.setItem(KEY, String(element.scrollTop));
    };
    element.addEventListener("scroll", save, { passive: true });
    return () => element.removeEventListener("scroll", save);
  }, []);

  return (
    <div ref={box} className={className}>
      {children}
    </div>
  );
}
