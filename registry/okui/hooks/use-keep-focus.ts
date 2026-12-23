// SPDX-License-Identifier: Apache-2.0
"use client";

import { useCallback, useEffect, useRef, type RefCallback } from "react";

/**
 * Keeps the keyboard's place when a press replaces what is inside an element: a question that folds
 * into a line, a list whose row is removed. The button that had the focus is gone, so the browser
 * drops the focus to the top of the page. Put the returned ref on the element and change `key` when
 * its content does: the focus goes to `next`, or to the element itself. It never takes a focus that
 * was not inside, or one the person has since moved elsewhere.
 */
export function useKeepFocus(
  key: unknown,
  next?: (root: HTMLElement) => HTMLElement | null | undefined,
): RefCallback<HTMLElement> {
  const root = useRef<HTMLElement | null>(null);
  // The last control inside that had the focus, kept while nothing else has taken it.
  const last = useRef<HTMLElement | null>(null);
  const find = useRef(next);
  useEffect(() => {
    find.current = next;
  });

  useEffect(() => {
    const element = root.current;
    const gone = last.current !== null && !last.current.isConnected;
    if (!element || !gone) return;
    last.current = null;
    const active = document.activeElement;
    if (active !== null && active !== document.body) return;
    const target = find.current?.(element) ?? element;
    // A plain element takes the focus from a script, and stays out of the tab order.
    if (target === element && !element.hasAttribute("tabindex")) element.tabIndex = -1;
    target.focus({ preventScroll: true });
  }, [key]);

  return useCallback((element) => {
    if (!element) return;
    root.current = element;
    const enter = (event: FocusEvent) => {
      last.current = event.target as HTMLElement;
    };
    const leave = (event: FocusEvent) => {
      const from = event.target as HTMLElement;
      // A control that is removed or disabled loses the focus too. Only a person leaving it counts.
      queueMicrotask(() => {
        // By now the focus may be on another control inside, which has taken its place here.
        if (last.current !== from || document.activeElement === from) return;
        if (from.isConnected && !from.matches(":disabled")) last.current = null;
      });
    };
    element.addEventListener("focusin", enter);
    element.addEventListener("focusout", leave);
    return () => {
      element.removeEventListener("focusin", enter);
      element.removeEventListener("focusout", leave);
      root.current = null;
    };
  }, []);
}
