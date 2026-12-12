// SPDX-License-Identifier: Apache-2.0
"use client";

import { useSyncExternalStore } from "react";

import { DEFAULT_COLOR_FORMAT, isColorFormat, type ColorFormat } from "../../_lib/colors-page";

// Two small stores the islands of the page share: the format, chosen once in the bar and read by
// every palette, and the notice that says what was copied. They live outside React because the
// bar, the palettes and the rail are separate islands in one server-rendered page.

type Listener = () => void;
function store<T>(initial: T) {
  let value = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => value,
    set(next: T) {
      value = next;
      for (const listener of listeners) listener();
    },
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

const formatStore = store<ColorFormat>(DEFAULT_COLOR_FORMAT);

export function useFormat(): ColorFormat {
  return useSyncExternalStore(formatStore.subscribe, formatStore.get, () => DEFAULT_COLOR_FORMAT);
}

/** The format is part of the address, so a link opens the page in the format it was shared in. */
export function setFormat(format: ColorFormat) {
  formatStore.set(format);
  const url = new URL(window.location.href);
  if (format === DEFAULT_COLOR_FORMAT) url.searchParams.delete("format");
  else url.searchParams.set("format", format);
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

export function readFormatFromAddress() {
  const wanted = new URL(window.location.href).searchParams.get("format");
  if (isColorFormat(wanted)) formatStore.set(wanted);
}

export type Notice = { text: string; ok: boolean; key: string };
const noticeStore = store<Notice | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

export const useNotice = () =>
  useSyncExternalStore(noticeStore.subscribe, noticeStore.get, () => null);

/** Copies text and says so, for a short while, in the region a screen reader reads. */
export async function copyWithNotice(
  text: string,
  key: string,
  messages: { done: string; failed: string },
) {
  let ok = true;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    ok = false;
  }
  noticeStore.set({ text: ok ? messages.done : messages.failed, ok, key });
  clearTimeout(timer);
  timer = setTimeout(() => noticeStore.set(null), 2400);
}
