// SPDX-License-Identifier: Apache-2.0
"use client";

import { useSyncExternalStore } from "react";

import { useSiteSound } from "../../_lib/site-sound";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(notify: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

export function useReduced() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

/** Whether the site makes no sound: it is off, or the reader asked for reduced motion. */
export function useSilent() {
  const { enabled } = useSiteSound();
  const reduced = useReduced();
  return !enabled || reduced;
}
