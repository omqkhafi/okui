// SPDX-License-Identifier: Apache-2.0
"use client";

import { VolumeHighIcon, VolumeOffIcon } from "@hugeicons/core-free-icons";
import { useSyncExternalStore } from "react";

import { Icon } from "@/components/okui/icon";
import { Label } from "@/components/okui/label";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";
import { Slider } from "@/components/okui/slider";
import { Switch } from "@/components/okui/switch";

import { siteMessages } from "../../_lib/messages";
import type { Locale } from "../../_lib/locale";
import { setSiteSound, useSiteSound } from "../../_lib/site-sound";
import { CONTROL_ICON } from "../control";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(notify: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/**
 * The header button for sound: its icon says whether the site is silent, and it opens a small panel
 * with the switch and the volume. Sound is off until the reader turns it on.
 */
export function SoundToggle({
  locale,
  className = CONTROL_ICON,
}: {
  locale: Locale;
  className?: string;
}) {
  const m = siteMessages[locale];
  const { enabled, volume } = useSiteSound();
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
  const silent = !enabled || reduced;
  return (
    <Popover>
      <PopoverTrigger
        render={<button type="button" />}
        className={className}
        aria-label={m.sound}
        title={m.sound}
      >
        <Icon icon={silent ? VolumeOffIcon : VolumeHighIcon} />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <PopoverHeader>
          <PopoverTitle>{m.sound}</PopoverTitle>
          <PopoverDescription>{reduced ? m.soundReduced : m.soundNote}</PopoverDescription>
        </PopoverHeader>
        <Label className="flex items-center justify-between gap-3 text-sm">
          {m.soundOn}
          <Switch checked={enabled} onCheckedChange={(next) => setSiteSound({ enabled: next })} />
        </Label>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground" aria-hidden="true">
            {m.soundVolume}
          </span>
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
        </div>
      </PopoverContent>
    </Popover>
  );
}
