// SPDX-License-Identifier: Apache-2.0
import { useSyncExternalStore } from "react";

/** The sound of the docs site: off until the reader turns it on, and remembered after that. */
export type SiteSound = { enabled: boolean; volume: number };

export const DEFAULT_SITE_SOUND: SiteSound = { enabled: false, volume: 0.6 };

const KEY = "ok-site-sound";
const listeners = new Set<() => void>();
let state: SiteSound | undefined;

/** Any stored value as a setting: each field kept if valid, else its default. */
export function sanitizeSiteSound(value: Partial<SiteSound> | null | undefined): SiteSound {
  const volume = value?.volume;
  return {
    enabled: value?.enabled === true,
    volume:
      typeof volume === "number" && Number.isFinite(volume)
        ? Math.min(1, Math.max(0, volume))
        : DEFAULT_SITE_SOUND.volume,
  };
}

function read(): SiteSound {
  if (state) return state;
  try {
    const stored = localStorage.getItem(KEY);
    state = sanitizeSiteSound(stored ? (JSON.parse(stored) as Partial<SiteSound>) : null);
  } catch {
    state = DEFAULT_SITE_SOUND;
  }
  return state;
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  // Another tab changed it: take its value.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    state = undefined;
    notify();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

/** The reader's sound choice. The server and the first render say "off"; the stored value arrives on hydration. */
export function useSiteSound(): SiteSound {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_SITE_SOUND);
}

export function setSiteSound(patch: Partial<SiteSound>) {
  state = sanitizeSiteSound({ ...read(), ...patch });
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked; the choice still applies until the next load.
  }
  for (const notify of listeners) notify();
}
