// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useRef, type ComponentProps } from "react";

type Entry = { node: HTMLElement; layer: 1 | 2; exposeBottom?: string };

const entries = new Set<Entry>();
let frame = 0;
let stop: (() => void) | null = null;

/**
 * One pass over every bar of the page, first layer first, setting `data-stuck` and the exposed edge
 * of each from where the bars are now. The state of a bar is never read back from the state of
 * another: the first layer is stuck when it has reached its line, which its own padding and margin
 * cannot move, and a second layer under a visible first one is stuck when that one is, since it sits
 * flush under it and docks with it. So the bars cannot disagree, and a transition of one (they animate
 * their padding and margin) cannot leave another in a stale state.
 */
function sync() {
  frame = 0;
  const list = [...entries].sort((a, b) => a.layer - b.layer);
  let first: boolean | null = null;
  for (const { node, layer, exposeBottom } of list) {
    // A page may let its bar scroll away (`position: static`): that one is never stuck.
    const shown = node.offsetParent !== null && getComputedStyle(node).position !== "static";
    const parent = node.parentElement;
    if (!shown) {
      node.removeAttribute("data-stuck");
      if (exposeBottom) parent?.style.removeProperty(exposeBottom);
      continue;
    }
    const box = node.getBoundingClientRect();
    let stuck: boolean;
    if (layer === 2 && first !== null) stuck = first;
    else {
      const line = parseFloat(getComputedStyle(node).top) || 0;
      stuck = box.top <= line + 0.5;
    }
    if (layer === 1) first = (first ?? false) || stuck;
    node.toggleAttribute("data-stuck", stuck);
    if (exposeBottom) parent?.style.setProperty(exposeBottom, `${box.bottom}px`);
  }
}

function schedule() {
  if (frame === 0) frame = requestAnimationFrame(sync);
}

/** Starts the listeners that keep the bars right, once for all of them. */
function start() {
  const watcher = new ResizeObserver(schedule);
  for (const { node } of entries) watcher.observe(node);
  // Content above the bars changing height moves them without a scroll or a resize of theirs.
  watcher.observe(document.documentElement);
  const events: [Window | Document, string][] = [
    [window, "scroll"],
    [window, "scrollend"],
    [window, "resize"],
    [window, "load"],
    [window, "pageshow"],
    [window, "hashchange"],
    [window, "popstate"],
    [document, "visibilitychange"],
    [document, "transitionend"],
  ];
  for (const [target, name] of events) target.addEventListener(name, schedule, { passive: true });
  void document.fonts?.ready.then(schedule);
  // The page may settle after mounting (scroll restoration, images, the sticky offset): look again.
  schedule();
  const later = window.setTimeout(schedule, 150);
  return () => {
    cancelAnimationFrame(frame);
    frame = 0;
    window.clearTimeout(later);
    watcher.disconnect();
    for (const [target, name] of events) target.removeEventListener(name, schedule);
  };
}

/**
 * A row of controls that sticks under the floating site header and docks to it. At rest it is a
 * plain toolbar; once the page has scrolled beneath it, `data-stuck` is set and it takes the width
 * and inset of the header bar, a radius on its lower corners, the translucent ground, blur and
 * shadow, with its top edge tucked behind the header (all in `.docked-bar`, in globals.css). The
 * Colors page's toolbar and the Create page's Customize bar are both this one, so they cannot drift.
 * The stuck state of all the bars of a page is worked out together, from geometry, in `sync`.
 */
export function DockedBar({
  className,
  children,
  layer = 1,
  exposeBottom,
  ...props
}: ComponentProps<"div"> & {
  /**
   * `2` is a bar that docks under another one: it sticks at that bar's lower edge (the variable
   * `exposeBottom` of the first), a little narrower, lower in elevation and behind it.
   */
  layer?: 1 | 2;
  /**
   * The name of a custom property to keep set, on the parent, to the bottom edge of this bar in the
   * window, so a bar that docks under it knows where to stick, whatever the height this bar has
   * (it wraps, scrolls or is hidden). Removed while this bar is not shown.
   */
  exposeBottom?: string;
}) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = bar.current;
    if (!node) return;
    const entry: Entry = { node, layer, exposeBottom };
    entries.add(entry);
    // The listeners are restarted to take in the new bar, which they observe.
    stop?.();
    stop = start();
    return () => {
      entries.delete(entry);
      if (exposeBottom) node.parentElement?.style.removeProperty(exposeBottom);
      stop?.();
      stop = entries.size > 0 ? start() : null;
    };
  }, [layer, exposeBottom]);

  return (
    <div
      ref={bar}
      className={`docked-bar${className ? ` ${className}` : ""}`}
      data-layer={layer === 2 ? "2" : undefined}
      {...props}
    >
      {children}
    </div>
  );
}
