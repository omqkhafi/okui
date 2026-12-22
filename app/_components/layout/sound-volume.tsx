// SPDX-License-Identifier: Apache-2.0
"use client";

import { Icon } from "../site-icon";
import { Slider } from "@/components/okui/slider";
import { VolumeHighIcon } from "@/lib/okui/icons/volume-high";

import { siteMessages } from "../../_lib/messages";
import type { Locale } from "../../_lib/locale";
import { setSiteSound, useSiteSound } from "../../_lib/site-sound";
import { useReduced } from "./sound-toggle";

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
    <section className="cp-group">
      <div className="cp-label">
        <h3>
          <Icon icon={VolumeHighIcon} size={14} />
          {m.soundVolume}
        </h3>
      </div>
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
    </section>
  );
}
