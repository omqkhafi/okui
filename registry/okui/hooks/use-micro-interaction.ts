// SPDX-License-Identifier: Apache-2.0
"use client";

import { useCallback, useEffect, useRef, useState, type RefCallback } from "react";

// The few micro interactions that are a moment and not a state need a small helper to be switched
// on and off. Everything here sets an attribute, and the CSS in foundation.css does the moving:
// `ok-flash` plays on `data-flash`, so under reduced motion (where there is no rule) the call
// changes an attribute and nothing else, and the state a control shows stays the thing that says
// what happened.

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Sets `attribute` on `element` so an animation keyed to it plays once, and clears it when that
 * animation ends. A second call during a play starts it again. Under reduced motion it does
 * nothing, because there is no rule for the attribute to switch on.
 */
export function playOnce(element: HTMLElement, attribute: string, value = "") {
  if (reducedMotion()) return;
  element.removeAttribute(attribute);
  // Reading the layout makes the browser see the attribute as new, so the animation restarts.
  void element.offsetWidth;
  element.setAttribute(attribute, value);
  const clear = (event: AnimationEvent) => {
    // An animation of a pseudo-element or of a child ends here too, and is not the one that ended.
    if (event.target !== element && event.pseudoElement === "") return;
    element.removeAttribute(attribute);
    element.removeEventListener("animationend", clear);
  };
  element.addEventListener("animationend", clear);
}

/**
 * The success and the error flash of a control with the `ok-flash` class. Put `ref` on the control
 * and call `flash("success")` when the thing it did has worked, or `flash("error")` when it has not.
 * It plays once, and it is quiet for a person who asks for less motion.
 *
 * ```tsx
 * const { ref, flash } = useFlash();
 * <button ref={ref} className="ok-flash" onClick={async () => flash((await save()) ? "success" : "error")} />
 * ```
 */
export function useFlash<T extends HTMLElement = HTMLElement>() {
  const node = useRef<T | null>(null);
  const ref: RefCallback<T> = useCallback((element) => {
    node.current = element;
  }, []);
  const flash = useCallback((kind: "success" | "error" = "success") => {
    if (node.current) playOnce(node.current, "data-flash", kind);
  }, []);
  return { ref, flash };
}

/**
 * A flag that is on for a time and then turns itself off, such as "copied" or "saved". Calling it
 * again while it is on starts the time over. It is cleared when the component goes away.
 */
export function useTransient(ms = 1600): [boolean, () => void] {
  const [on, setOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const start = useCallback(() => {
    clearTimeout(timer.current);
    setOn(true);
    timer.current = setTimeout(() => setOn(false), ms);
  }, [ms]);
  return [on, start];
}

/**
 * The feedback of a copy button: `copied` is true for a moment after the text is on the clipboard,
 * so the button can swap its icon for a check (`swapMotion`) and say it in words for a screen reader.
 * `failed` is true when the browser refuses (a page that is not secure, a denied permission), so a
 * button can say that too instead of staying silent.
 */
export function useCopy(options: { resetAfter?: number } = {}) {
  const { resetAfter = 1600 } = options;
  const [copied, markCopied] = useTransient(resetAfter);
  const [failed, markFailed] = useTransient(resetAfter);
  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        markCopied();
        return true;
      } catch {
        markFailed();
        return false;
      }
    },
    [markCopied, markFailed],
  );
  return { copied, failed, copy };
}
