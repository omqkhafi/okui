// SPDX-License-Identifier: Apache-2.0
"use client";

import { useCallback, type RefCallback } from "react";

// A press on a control that cannot change plays one small nudge, so the control answers instead
// of staying silent. It changes no state, emits nothing and moves no focus: the only effect is the
// `data-nudging` attribute, which `ok-nudge` (foundation.css) turns into one play of ok-shake at
// the nudge distance. Under reduced motion there is no rule and no play.

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// The size of the press target around a control: the same minimum Button keeps.
const hitMin = () => (window.matchMedia("(pointer: coarse)").matches ? 44 : 24);

/** Plays the nudge of `element` once. A press during a play starts it again. */
export function nudge(element: HTMLElement) {
  if (reduced()) return;
  element.removeAttribute("data-nudging");
  // Reading the layout makes the browser see the attribute as new, so the animation restarts.
  void element.offsetWidth;
  element.setAttribute("data-nudging", "");
  element.addEventListener("animationend", () => element.removeAttribute("data-nudging"), {
    once: true,
  });
}

const nudged = new WeakSet<Event>();

// What blocks a press, read when the press happens: a control can be blocked by its own props, by
// a group or by a fieldset, and each of them sets one of these.
const BLOCKED = ":disabled, [aria-disabled='true'], [data-disabled], [data-readonly]";

/**
 * A ref callback for a control that can be blocked (disabled or read-only): a primary press on
 * the control, on its label, or on the space around it plays the control's nudge while it is
 * blocked, and does nothing otherwise. Give the control the `ok-nudge` class and
 * `data-disabled:pointer-events-none`: a disabled element may swallow pointer events, so with no
 * events of its own the press lands on its parent, and that and the labels are what is read.
 */
export function useBlockedPress(): RefCallback<HTMLElement> {
  return useCallback((control) => {
    if (!control) return;
    const parent = control.parentElement;
    const labels = [...((control as HTMLButtonElement).labels ?? [])];
    // Whether a primary press is on the control, its label, or its press target.
    const blockedPress = (event: MouseEvent) => {
      if (event.button !== 0 || !control.matches(BLOCKED)) return false;
      const target = event.target as Node;
      return (
        control.contains(target) ||
        labels.some((label) => label.contains(target)) ||
        (!onAnotherControl(control, target) && around(control, event.clientX, event.clientY))
      );
    };
    const press = (event: Event) => {
      // One press reaches the label and then the parent, and plays once.
      if (nudged.has(event) || !blockedPress(event as PointerEvent)) return;
      nudged.add(event);
      nudge(control);
    };
    // A blocked press moves no focus: the browser would take it from the control that has it.
    const keepFocus = (event: Event) => {
      if (blockedPress(event as MouseEvent)) event.preventDefault();
    };
    const listened = new Set<EventTarget>([...labels, ...(parent ? [parent] : [])]);
    for (const target of listened) {
      target.addEventListener("pointerdown", press);
      target.addEventListener("mousedown", keepFocus);
    }
    return () => {
      for (const target of listened) {
        target.removeEventListener("pointerdown", press);
        target.removeEventListener("mousedown", keepFocus);
      }
    };
  }, []);
}

// Whether a point is in the press target of a control: the control grown to the touch minimum.
function around(control: HTMLElement, x: number, y: number) {
  const box = control.getBoundingClientRect();
  const min = hitMin();
  const growX = Math.max(0, (min - box.width) / 2);
  const growY = Math.max(0, (min - box.height) / 2);
  return (
    x >= box.left - growX &&
    x <= box.right + growX &&
    y >= box.top - growY &&
    y <= box.bottom + growY
  );
}

const CONTROLS =
  "button, a[href], input, select, textarea, [role='switch'], [role='checkbox'], [role='radio']";

// Press targets of neighbors can overlap on a touch screen, such as the items of a joined group.
// A press that lands on another control is that control's.
function onAnotherControl(control: HTMLElement, target: Node) {
  const other = target instanceof Element ? target.closest(CONTROLS) : null;
  return other !== null && other !== control && !control.contains(other);
}
