// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export type TabItem = {
  id: string;
  label: ReactNode;
  panel: ReactNode;
  /** Content that follows the second choice (`options`), by option id, after `panel`. */
  byOption?: Record<string, ReactNode>;
};
export type TabOption = { id: string; label: string };

type Props = {
  label: string;
  items: TabItem[];
  /** "pill" for the main switch of a block, "line" for the small package-manager tabs. */
  variant?: "pill" | "line";
  /** Extra content at the end of the tab row; a function gets the id of the selected tab. */
  trailing?: ReactNode | ((active: string) => ReactNode);
  className?: string;
  /** A second choice shown next to the tabs, like "With ring": it picks which `byOption` content each tab shows. */
  options?: { label: string; items: TabOption[] };
  /** Tab ids that are also anchors on the page: a link to one opens its tab and scrolls to it. */
  anchors?: boolean;
};

// The sliding background of a row of buttons: it is placed from the measured box of the selected
// one, and slides when that changes. `null` until measured, and the selected button paints its own
// background until then. Placement is from the start edge, so it is logical in both directions.
function useSlider(active: string, key: string) {
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const list = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  // The first placement is not animated: the indicator would otherwise slide in from the corner.
  const [slide, setSlide] = useState(false);

  useLayoutEffect(() => {
    const node = list.current;
    if (!node) return;
    function measure() {
      const tab = buttons.current.get(active);
      if (!tab) return;
      const rtl = getComputedStyle(node!).direction === "rtl";
      const x = rtl ? node!.clientWidth - tab.offsetLeft - tab.offsetWidth : tab.offsetLeft;
      const next = { x, y: tab.offsetTop, w: tab.offsetWidth, h: tab.offsetHeight };
      setBox((now) =>
        now && now.x === next.x && now.y === next.y && now.w === next.w && now.h === next.h
          ? now
          : next,
      );
    }
    measure();
    // Fonts, a wrapped row or a resized window move the buttons without a click.
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    for (const tab of buttons.current.values()) observer.observe(tab);
    return () => observer.disconnect();
  }, [active, key]);

  const placed = box !== null;
  useEffect(() => {
    if (!placed) return;
    const frame = requestAnimationFrame(() => setSlide(true));
    return () => cancelAnimationFrame(frame);
  }, [placed]);

  return {
    buttons,
    list,
    placed,
    attrs: {
      "data-slide": box ? (slide ? "on" : "still") : undefined,
      style: box
        ? ({
            "--i-x": `${box.x}px`,
            "--i-y": `${box.y}px`,
            "--i-w": `${box.w}px`,
            "--i-h": `${box.h}px`,
          } as CSSProperties)
        : undefined,
    },
  };
}

// Every panel is rendered on the server and only hidden here, so a tab switch never waits for
// code and the markup is complete without scripts.
export function Tabs({
  label,
  items,
  variant = "line",
  trailing,
  className,
  options,
  anchors,
}: Props) {
  const base = useId();
  const [active, setActive] = useState(items[0]?.id ?? "");
  const ids = items.map((item) => item.id).join("|");
  const main = useSlider(active, ids);
  const [option, setOption] = useState(options?.items[0]?.id ?? "");
  const sub = useSlider(option, options?.items.map((item) => item.id).join("|") ?? "");
  const buttons = main.buttons;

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
        <div
          ref={main.list}
          role="tablist"
          aria-label={label}
          onKeyDown={onKeyDown}
          className="tabs-list"
          {...main.attrs}
        >
          {main.placed ? <span aria-hidden="true" className="tabs-indicator" /> : null}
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
        {options ? (
          <div
            ref={sub.list}
            role="group"
            aria-label={options.label}
            className="tabs-list tabs-options"
            {...sub.attrs}
          >
            {sub.placed ? <span aria-hidden="true" className="tabs-indicator" /> : null}
            {options.items.map((item) => (
              <button
                key={item.id}
                ref={(node) => {
                  if (node) sub.buttons.current.set(item.id, node);
                  else sub.buttons.current.delete(item.id);
                }}
                type="button"
                aria-pressed={item.id === option}
                onClick={() => setOption(item.id)}
                className="tabs-tab ok-focus-ring ok-press"
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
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
          {item.byOption?.[option]}
        </div>
      ))}
    </div>
  );
}
