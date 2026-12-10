// SPDX-License-Identifier: Apache-2.0
"use client";

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { Icon } from "@/components/okui/icon";

import { toHex, toHslString, toOklchString, toRgbString } from "../../_lib/color";
import type { SiteMessages } from "../../_lib/messages";
import {
  PALETTE_GROUPS,
  TAILWIND_STEPS,
  paletteScale,
  type PaletteGroup,
  type PaletteName,
  type TailwindStep,
} from "../../_lib/palettes";

type Messages = SiteMessages["themes"]["colors"];
const FORMATS = ["oklch", "hex", "rgb", "hsl", "var", "class"] as const;
type Format = (typeof FORMATS)[number];

// The format is one choice for the whole page, made once at the top and read by every palette, so
// it lives outside React: a small store the palettes subscribe to.
let current: Format = "oklch";
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
function setFormat(format: Format) {
  current = format;
  for (const listener of listeners) listener();
}
const useFormat = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => "oklch" as Format,
  );

/** One step of a palette in a format: a color, a CSS variable or a Tailwind class. */
function valueOf(name: PaletteName, step: TailwindStep, format: Format): string {
  if (format === "var") return `var(--color-${name}-${step})`;
  if (format === "class") return `bg-${name}-${step}`;
  const color = paletteScale(name)[step];
  if (format === "hex") return toHex(color);
  if (format === "rgb") return toRgbString(color);
  if (format === "hsl") return toHslString(color);
  return toOklchString(color);
}

// What "copy palette" puts on the clipboard: a block of variables for the color formats, and the
// variables or classes themselves, one per line, for the other two.
function paletteText(name: PaletteName, format: Format): string {
  return TAILWIND_STEPS.map((step) => {
    const value = valueOf(name, step, format);
    return format === "var" || format === "class" ? value : `--color-${name}-${step}: ${value};`;
  }).join("\n");
}

const capital = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

// Writes to the clipboard and says it did, for a short while, in a region a screen reader reads.
function useCopy() {
  const [done, setDone] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return {
    done,
    copy(key: string, text: string) {
      void navigator.clipboard.writeText(text).then(() => {
        setDone(key);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setDone(null), 1600);
      });
    },
  };
}

const PILL =
  "ok-focus-ring ok-press inline-flex min-h-9 items-center justify-center rounded-(--ok-radius-control) border px-3 text-sm whitespace-nowrap";

/** The choice of format, shown once at the top of the page. */
export function ColorFormat({ m }: { m: Messages }) {
  const format = useFormat();
  return (
    <div
      role="group"
      aria-label={m.format}
      className="sticky top-14 z-10 -mx-1 mb-6 flex flex-wrap items-center gap-2 border-b border-border bg-background px-1 py-2"
    >
      <span className="text-sm text-muted-foreground">{m.format}</span>
      {FORMATS.map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={format === id}
          onClick={() => setFormat(id)}
          className={`${PILL} ${
            format === id
              ? "border-transparent bg-primary text-primary-foreground"
              : "border-border text-foreground ok-hover"
          }`}
        >
          {m.formats[id]}
        </button>
      ))}
    </div>
  );
}

function Palette({ name, m }: { name: PaletteName; m: Messages }) {
  const format = useFormat();
  const [active, setActive] = useState<TailwindStep | null>(null);
  const { done, copy } = useCopy();
  const shown = active === null ? null : valueOf(name, active, format);
  return (
    <section id={name} aria-label={capital(name)} className="scroll-mt-28">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{capital(name)}</h3>
        <button
          type="button"
          onClick={() => copy(`${name}:all`, paletteText(name, format))}
          className="ok-focus-ring ok-hover inline-flex min-h-8 items-center gap-1.5 rounded-(--ok-radius-control) px-2 text-xs text-muted-foreground"
        >
          <Icon icon={done === `${name}:all` ? Tick02Icon : Copy01Icon} size={16} />
          {done === `${name}:all` ? m.copied : m.copyPalette}
        </button>
      </div>
      <ul
        dir="ltr"
        className="m-0 grid list-none grid-cols-6 gap-x-2 gap-y-3 p-0 sm:grid-cols-11 [&>li]:m-0 [&>li]:p-0"
      >
        {TAILWIND_STEPS.map((step) => (
          <li key={step}>
            <button
              type="button"
              aria-label={`${name}-${step}: ${valueOf(name, step, format)}`}
              onClick={() => copy(`${name}:${step}`, valueOf(name, step, format))}
              onMouseEnter={() => setActive(step)}
              onFocus={() => setActive(step)}
              onMouseLeave={() => setActive(null)}
              onBlur={() => setActive(null)}
              className="ok-focus-ring ok-press group flex w-full flex-col items-center gap-1.5 rounded-lg"
            >
              <span
                className="block h-12 w-full rounded-lg ring-1 ring-foreground/10 ring-inset"
                style={{ backgroundColor: toOklchString(paletteScale(name)[step]) }}
              />
              <span className="text-[0.6875rem] text-muted-foreground tabular-nums">
                {done === `${name}:${step}` ? m.copied : step}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p
        dir="ltr"
        aria-live="polite"
        className="mt-2 min-h-5 font-mono text-xs text-muted-foreground"
      >
        {shown === null ? "" : `${name}-${active} · ${shown}`}
      </p>
    </section>
  );
}

/** The palettes of one group: neutral, neutral with a tint, or the colors. */
export function ColorPalettes({ group, m }: { group: PaletteGroup; m: Messages }) {
  const names = PALETTE_GROUPS.find((entry) => entry.group === group)?.names ?? [];
  return (
    <div className="not-prose my-6 flex flex-col gap-8">
      {names.map((name) => (
        <Palette key={name} name={name} m={m} />
      ))}
    </div>
  );
}
