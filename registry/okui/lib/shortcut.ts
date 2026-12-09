// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

/** A shortcut written as keys joined by `+`: `"/"`, `"k"`, `"mod+k"`, `"ctrl+shift+f"`. `mod` is
 * Command on a Mac and Control elsewhere. */
export type Shortcut = string;

export type Parsed = {
  key: string;
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
};

const ALIASES: Record<string, keyof Omit<Parsed, "key">> = {
  mod: "mod",
  cmd: "meta",
  command: "meta",
  meta: "meta",
  ctrl: "ctrl",
  control: "ctrl",
  alt: "alt",
  option: "alt",
  shift: "shift",
};

export function parseShortcut(spec: Shortcut): Parsed {
  const parsed: Parsed = {
    key: "",
    mod: false,
    ctrl: false,
    meta: false,
    alt: false,
    shift: false,
  };
  const parts = spec
    .trim()
    .split(/\+(?=.)/)
    .map((part) => part.trim().toLowerCase());
  for (const part of parts) {
    const modifier = ALIASES[part];
    if (modifier) parsed[modifier] = true;
    else parsed.key = part;
  }
  return parsed;
}

/** True when the shortcut needs a modifier key, so it still works while a field has focus. */
export const hasModifier = (spec: Shortcut): boolean => {
  const { mod, ctrl, meta, alt } = parseShortcut(spec);
  return mod || ctrl || meta || alt;
};

// A letter or a digit is told by the physical key as well as by what it types, so a shortcut like
// Control+K still works on a keyboard layout whose K key types another script, and an Option key
// on a Mac, which changes what a key types, does not break one.
function sameKey(event: KeyboardEvent, key: string): boolean {
  if (event.key.toLowerCase() === key) return true;
  if (/^[a-z]$/.test(key)) return event.code === `Key${key.toUpperCase()}`;
  if (/^\d$/.test(key)) return event.code === `Digit${key}`;
  return key === "/" && event.code === "Slash";
}

export function matchesShortcut(event: KeyboardEvent, parsed: Parsed, mac: boolean): boolean {
  if (!parsed.key || !sameKey(event, parsed.key)) return false;
  const wantMeta = parsed.meta || (parsed.mod && mac);
  const wantCtrl = parsed.ctrl || (parsed.mod && !mac);
  return (
    event.metaKey === wantMeta &&
    event.ctrlKey === wantCtrl &&
    event.altKey === parsed.alt &&
    // A shifted symbol, like "?", already carries its shift in the key.
    (parsed.key.length > 1 || /[a-z0-9]/.test(parsed.key) ? event.shiftKey === parsed.shift : true)
  );
}

const isEditable = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName);
};

const noop = () => () => {};
const onMac = () => /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);

/** Whether the page runs on a Mac. False on the server and while the page hydrates. */
export function useIsMac(): boolean {
  return React.useSyncExternalStore(noop, onMac, () => false);
}

/** The keys of a shortcut as shown on a key cap: `["⌘", "K"]`, `["Ctrl", "K"]` or `["/"]`. */
export function shortcutLabel(spec: Shortcut, mac: boolean): string[] {
  const parsed = parseShortcut(spec);
  const keys: string[] = [];
  if (parsed.ctrl || (parsed.mod && !mac)) keys.push(mac ? "⌃" : "Ctrl");
  if (parsed.alt) keys.push(mac ? "⌥" : "Alt");
  if (parsed.shift) keys.push(mac ? "⇧" : "Shift");
  if (parsed.meta || (parsed.mod && mac)) keys.push(mac ? "⌘" : "Win");
  keys.push(parsed.key.length === 1 ? parsed.key.toUpperCase() : parsed.key);
  return keys;
}

/** The value of `aria-keyshortcuts` for a shortcut. */
export function ariaShortcut(spec: Shortcut): string {
  const parsed = parseShortcut(spec);
  const key = parsed.key.length === 1 ? parsed.key.toUpperCase() : parsed.key;
  const base = [parsed.alt && "Alt", parsed.shift && "Shift"].filter(Boolean);
  if (parsed.mod)
    return [...base, "Control", key].join("+") + " " + [...base, "Meta", key].join("+");
  return [...base, parsed.ctrl && "Control", parsed.meta && "Meta", key].filter(Boolean).join("+");
}

/**
 * Focuses (and selects) the element when the shortcut is pressed anywhere on the page. A shortcut
 * with no modifier, like `/`, is ignored while the person types in another field, so it can still
 * be typed there.
 */
export function useShortcut(
  ref: React.RefObject<HTMLElement | null>,
  spec: Shortcut | undefined,
  mac: boolean,
): void {
  React.useEffect(() => {
    if (!spec) return;
    const parsed = parseShortcut(spec);
    const free = !hasModifier(spec);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.repeat) return;
      if (!matchesShortcut(event, parsed, mac)) return;
      if (free && isEditable(event.target)) return;
      const element = ref.current;
      if (!element) return;
      event.preventDefault();
      element.focus();
      if (element instanceof HTMLInputElement) element.select();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [ref, spec, mac]);
}
