// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { ServedScript } from "../served-script";

const KEY = "ok-sidebar-scroll";

type Box = HTMLElement & { okPlaced?: boolean };

// Puts the list where the reader left it, and moves it from there only if that would leave the open
// page out of sight (or under the pinned headings at the top). The server's HTML runs this as it is
// parsed, so it is written to stand on its own: nothing from outside it, the key comes in.
function place(box: Box, key: string) {
  // The column is not drawn on a narrow screen.
  if (!box.clientHeight) return;
  box.okPlaced = true;
  try {
    const saved = Number(sessionStorage.getItem(key));
    if (saved > 0) box.scrollTop = saved;
  } catch {
    // Storage can be blocked; the open page is still shown.
  }
  const link = box.querySelector("[aria-current=page]");
  if (!link) return;
  const around = box.getBoundingClientRect();
  const at = link.getBoundingClientRect();
  const top = at.top - around.top;
  if (top < 140 || at.bottom - around.top > box.clientHeight - 24) {
    box.scrollTop += top - (box.clientHeight - at.height) / 2;
  }
}

const FIRST_PAINT = `(${place.toString()})(document.currentScript.previousElementSibling,"${KEY}")`;

// The sidebar is drawn again for each page, so its scroll position is stored and put back, with the
// open page in view. On a load that happens before first paint; on a move inside the site, here.
export function ScrollKeeper({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element: Box | null = box.current;
    if (!element) return;
    // Not again after the served script: the reader may have scrolled since.
    if (!element.okPlaced) place(element, KEY);
    // While the list is filtered it is shorter, and the browser moves the position to fit it. That
    // is not where the reader was, so it is not stored; the list puts the old one back.
    const save = () => {
      if (element.querySelector("[data-filtering]")) return;
      sessionStorage.setItem(KEY, String(element.scrollTop));
    };
    save();
    element.addEventListener("scroll", save, { passive: true });
    return () => element.removeEventListener("scroll", save);
  }, []);

  return (
    <>
      <div ref={box} className={className}>
        {children}
      </div>
      <ServedScript code={FIRST_PAINT} />
    </>
  );
}
