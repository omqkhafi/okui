// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { Slider } from "@/components/okui/slider";
import { Switch } from "@/components/okui/switch";
import { SoundProvider, useSound } from "@/lib/okui/sound";
import { sounds, type SoundName } from "@/lib/okui/sounds";

import type { Locale } from "../../_lib/locale";
import { SOUND_GROUPS, SOUND_LABELS, SOUND_PAGE } from "../../_lib/sound-labels";
import { CopyButton } from "../copy-button";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(notify: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

function SoundCard({ name, locale }: { name: SoundName; locale: Locale }) {
  const t = SOUND_PAGE[locale];
  const index = locale === "ar" ? 1 : 0;
  const label = SOUND_LABELS[name];
  const play = useSound(name);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const milliseconds = Math.round(sounds[name].duration * 1000);
  const title = label.name[index];

  function press() {
    play();
    setPlaying(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPlaying(false), Math.max(milliseconds, 180));
  }

  return (
    <li
      data-sound={name}
      data-playing={playing ? "" : undefined}
      className="group m-0! flex min-w-0 items-stretch rounded-(--ok-radius-surface) bg-card text-card-foreground shadow-md transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out) data-playing:bg-muted"
    >
      <button
        type="button"
        onClick={press}
        className="ok-focus-ring ok-press ok-hover flex min-w-0 flex-1 flex-col gap-1 rounded-s-(--ok-radius-control) p-3 text-start"
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm font-medium">{title}</span>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums" dir="ltr">
            {milliseconds} ms
          </span>
        </span>
        <span className="line-clamp-2 text-xs text-pretty text-muted-foreground">
          {label.use[index]}
        </span>
        <code
          dir="ltr"
          className="mt-1 truncate text-start text-xs text-muted-foreground"
        >{`sounds.${name}`}</code>
        <span className="sr-only">. {t.play(title)}</span>
      </button>
      <CopyButton
        text={`sounds.${name}.play();`}
        label={t.copy(title)}
        done={t.copied}
        failed={t.failed}
        className="m-1.5 self-start"
      />
    </li>
  );
}

function Library({ locale }: { locale: Locale }) {
  const t = SOUND_PAGE[locale];
  const index = locale === "ar" ? 1 : 0;
  const [query, setQuery] = useState("");
  const total = SOUND_GROUPS.reduce((sum, group) => sum + group.sounds.length, 0);

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return SOUND_GROUPS.map((group) => ({
      ...group,
      sounds: group.sounds.filter((name) => {
        if (!needle) return true;
        const label = SOUND_LABELS[name];
        return [name, ...label.name, ...label.use].some((text) =>
          text.toLowerCase().includes(needle),
        );
      }),
    })).filter((group) => group.sounds.length > 0);
  }, [query]);
  const shown = groups.reduce((sum, group) => sum + group.sounds.length, 0);

  return (
    <div className="flex flex-col gap-6">
      <Input
        fullWidth
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t.search}
        aria-label={t.searchLabel}
      />
      <p className="m-0 text-sm text-muted-foreground" role="status">
        {shown === 0 ? t.none : t.count(shown, total)}
      </p>
      {groups.map((group) => (
        <section
          key={group.id}
          aria-labelledby={`sounds-${group.id}`}
          className="flex flex-col gap-3"
        >
          <h3 id={`sounds-${group.id}`} className="m-0 text-base font-medium">
            {group.title[index]}
          </h3>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-2 p-0">
            {group.sounds.map((name) => (
              <SoundCard key={name} name={name} locale={locale} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/**
 * The whole library as cards: a press plays a sound and a button copies its line of code. It sits
 * inside its own `SoundProvider`, so the switch and the volume above it are the ones a project
 * would give its users.
 */
export function SoundLibrary({ locale }: { locale: Locale }) {
  const t = SOUND_PAGE[locale];
  const [enabled, setEnabled] = useState(true);
  const [volume, setVolume] = useState(70);
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

  return (
    <SoundProvider enabled={enabled} volume={volume / 100}>
      <div role="region" aria-label={t.region} className="my-6 flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-(--ok-radius-surface) bg-muted p-3">
          <Label className="flex items-center gap-2 text-sm">
            <Switch checked={enabled} onCheckedChange={setEnabled} />
            {t.enabled}
          </Label>
          <div className="flex min-w-48 flex-1 items-center gap-3">
            <span className="text-sm text-muted-foreground" aria-hidden="true">
              {t.volume}
            </span>
            <Slider
              aria-label={t.volume}
              min={0}
              max={100}
              step={5}
              value={volume}
              onValueChange={(next: number | number[]) =>
                setVolume(Array.isArray(next) ? (next[0] ?? 0) : next)
              }
              disabled={!enabled}
            />
          </div>
        </div>
        {!enabled || reduced ? (
          <p className="m-0 text-sm text-muted-foreground" role="status">
            {reduced ? t.reducedMotion : t.off}
          </p>
        ) : null}
        <Library locale={locale} />
      </div>
    </SoundProvider>
  );
}
