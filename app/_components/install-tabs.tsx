// SPDX-License-Identifier: Apache-2.0
"use client";

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useId, useRef, useState, type KeyboardEvent } from "react";

import { Icon } from "@/components/okui/icon";

import type { Locale } from "../_lib/locale";
import { siteMessages } from "../_lib/messages";
import { CONTROL } from "./control";

// The only place the four package managers appear: install instructions for users of OKUI.
const MANAGERS = [
  { name: "bun", prefix: "bunx --bun shadcn@latest" },
  { name: "npm", prefix: "npx shadcn@latest" },
  { name: "pnpm", prefix: "pnpm dlx shadcn@latest" },
  { name: "yarn", prefix: "yarn dlx shadcn@latest" },
] as const;

/** `items` are registry item names such as "@okui/icon". */
export function InstallTabs({ items, locale }: { items: string[]; locale: Locale }) {
  const m = siteMessages[locale];
  const id = useId();
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const manager = MANAGERS[active] ?? MANAGERS[0];
  const command = `${manager.prefix} add ${items.join(" ")}`;

  function select(index: number) {
    setActive(index);
    setCopied(false);
    tabs.current[index]?.focus();
  }

  // Arrow keys follow the visual direction, so they swap in Arabic pages.
  function onKeyDown(event: KeyboardEvent) {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step =
      event.key === "ArrowRight" ? (rtl ? -1 : 1) : event.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
    if (step) select((active + step + MANAGERS.length) % MANAGERS.length);
    else if (event.key === "Home") select(0);
    else if (event.key === "End") select(MANAGERS.length - 1);
    else return;
    event.preventDefault();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="my-4 overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex items-center gap-2 border-b border-border bg-muted p-2">
        <div
          role="tablist"
          aria-label={m.packageManager}
          onKeyDown={onKeyDown}
          className="flex gap-1"
        >
          {MANAGERS.map(({ name }, index) => (
            <button
              key={name}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${name}`}
              aria-selected={index === active}
              aria-controls={`${id}-panel`}
              tabIndex={index === active ? 0 : -1}
              onClick={() => select(index)}
              className={`ok-focus-ring min-h-8 rounded-(--ok-radius-control) px-3 text-sm ${
                index === active ? "bg-background font-medium" : "text-muted-foreground"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`${CONTROL} ms-auto min-h-8 border-0`}
          aria-label={m.copy}
          onClick={copy}
        >
          <Icon icon={copied ? Tick02Icon : Copy01Icon} />
          <span role="status" className="text-xs">
            {copied ? m.copied : ""}
          </span>
        </button>
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${manager.name}`}>
        <pre dir="ltr" tabIndex={0} className="overflow-x-auto p-3.5 text-start text-sm">
          <code>{command}</code>
        </pre>
      </div>
    </div>
  );
}
