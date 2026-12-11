// SPDX-License-Identifier: Apache-2.0
"use client";

import { VolumeHighIcon } from "@hugeicons/core-free-icons";
import { useSyncExternalStore } from "react";

import { Icon } from "@/components/okui/icon";
import { Slider } from "@/components/okui/slider";

import { siteMessages } from "../../_lib/messages";
import type { Locale } from "../../_lib/locale";
import { setSiteSound, useSiteSound } from "../../_lib/site-sound";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(notify: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

function useReduced() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

/** Whether the site makes no sound: it is off, or the reader asked for reduced motion. */
export function useSilent() {
  const { enabled } = useSiteSound();
  const reduced = useReduced();
  return !enabled || reduced;
}

/**
 * How loud the site is, as a group of the settings sheet. The header's sound button turns sound on
 * and off; this sets the level, and says why nothing plays while it is off or held back.
 */
export function SoundVolume({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  const { enabled, volume } = useSiteSound();
  const reduced = useReduced();
  const note = reduced ? m.soundReduced : enabled ? null : m.soundNote;
  return (
    <fieldset className="setting">
      <legend>
        <Icon icon={VolumeHighIcon} className="size-3.5" />
        {m.soundVolume}
      </legend>
      <Slider
        aria-label={m.soundVolume}
        min={0}
        max={100}
        step={5}
        value={Math.round(volume * 100)}
        disabled={!enabled}
        onValueChange={(next: number | number[]) =>
          setSiteSound({ volume: (Array.isArray(next) ? (next[0] ?? 0) : next) / 100 })
        }
      />
      {note ? <p className="settings-note">{note}</p> : null}
    </fieldset>
  );
}
