// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect } from "react";

import {
  FAVICON_FADE_MS,
  FAVICON_LETTERS,
  faviconMarkCrossfadeSvg,
  faviconMarkSvg,
  type FaviconLetter,
} from "../_lib/favicon-mark";

const FAVICON_FADE_STEPS = 10;

function setFaviconHref(href: string) {
  let link = document.querySelector<HTMLLinkElement>("link[data-okui-favicon-cycle]");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.sizes = "any";
    link.dataset.okuiFaviconCycle = "";
  }
  link.href = href;
  // Next keeps its own icon link in <head>. Appending again moves this one after it, which is the
  // link the tab uses, and leaves the static file's href alone.
  document.head.appendChild(link);
}

/**
 * Cycles the tab icon through O, K, U, then I, with a blurred morph between letters.
 *
 * It writes its own icon link, so opening a page leaves the static O tile (`app/icon.svg`) in
 * place for a browser that has not run this yet.
 *
 * Mount once, from the root layout.
 *
 * @param intervalMs - How long each letter is held, including the morph. Default 1500.
 */
export function FaviconCycle({ intervalMs = 1500 }: { intervalMs?: number }) {
  useEffect(() => {
    let i = 0;
    let cancelled = false;
    let objectUrl: string | null = null;
    const timers: number[] = [];

    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    const paint = (svg: string) => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      setFaviconHref(objectUrl);
    };

    const holdMs = Math.max(intervalMs - FAVICON_FADE_MS, 200);

    const runCycle = () => {
      if (cancelled) return;
      const from: FaviconLetter = FAVICON_LETTERS[i]!;
      const to: FaviconLetter = FAVICON_LETTERS[(i + 1) % FAVICON_LETTERS.length]!;

      paint(faviconMarkSvg(from));

      later(() => {
        if (cancelled) return;
        const stepMs = FAVICON_FADE_MS / FAVICON_FADE_STEPS;
        for (let s = 1; s <= FAVICON_FADE_STEPS; s++) {
          const t = s / FAVICON_FADE_STEPS;
          later(() => {
            if (cancelled) return;
            paint(faviconMarkCrossfadeSvg(from, to, t));
            if (s === FAVICON_FADE_STEPS) {
              i = (i + 1) % FAVICON_LETTERS.length;
              later(runCycle, 0);
            }
          }, s * stepMs);
        }
      }, holdMs);
    };

    runCycle();

    return () => {
      cancelled = true;
      for (const id of timers) window.clearTimeout(id);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [intervalMs]);

  return null;
}
