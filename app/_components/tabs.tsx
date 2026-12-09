// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type TabItem = { id: string; label: ReactNode; panel: ReactNode };

type Props = {
  label: string;
  items: TabItem[];
  /** "pill" for the main switch of a block, "line" for the small package-manager tabs. */
  variant?: "pill" | "line";
  /** Extra content at the end of the tab row; a function gets the id of the selected tab. */
  trailing?: ReactNode | ((active: string) => ReactNode);
  className?: string;
  /** Tab ids that are also anchors on the page: a link to one opens its tab and scrolls to it. */
  anchors?: boolean;
};

// Every panel is rendered on the server and only hidden here, so a tab switch never waits for
// code and the markup is complete without scripts.
export function Tabs({ label, items, variant = "line", trailing, className, anchors }: Props) {
  const base = useId();
  const [active, setActive] = useState(items[0]?.id ?? "");
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  const ids = items.map((item) => item.id).join("|");
  useEffect(() => {
    if (!anchors) return;
    function follow() {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!ids.split("|").includes(id)) return;
      setActive(id);
      // The panel is shown on the next render; the anchor is scrolled to once it has a box.
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [anchors, ids]);

  function select(id: string) {
    setActive(id);
    buttons.current.get(id)?.focus();
  }

  // Arrow keys follow the visual direction, so they swap in RTL.
  function onKeyDown(event: KeyboardEvent) {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const at = items.findIndex((item) => item.id === active);
    const step =
      event.key === "ArrowRight" ? (rtl ? -1 : 1) : event.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
    let next: number;
    if (step) next = (at + step + items.length) % items.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else return;
    event.preventDefault();
    select(items[next]!.id);
  }

  return (
    <div className={`tabs ${className ?? ""}`} data-variant={variant}>
      <div className="tabs-bar">
        <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="tabs-list">
          {items.map((item) => (
            <button
              key={item.id}
              ref={(node) => {
                if (node) buttons.current.set(item.id, node);
                else buttons.current.delete(item.id);
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${item.id}`}
              aria-selected={item.id === active}
              aria-controls={`${base}-panel-${item.id}`}
              tabIndex={item.id === active ? 0 : -1}
              onClick={() => setActive(item.id)}
              className="tabs-tab ok-focus-ring ok-press"
            >
              {item.label}
            </button>
          ))}
        </div>
        {typeof trailing === "function" ? trailing(active) : trailing}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${base}-panel-${item.id}`}
          aria-labelledby={`${base}-tab-${item.id}`}
          hidden={item.id !== active}
          className="tabs-panel"
        >
          {item.panel}
        </div>
      ))}
    </div>
  );
}
