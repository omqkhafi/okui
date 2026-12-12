// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  FeedbackProvider,
  type FeedbackDetail,
  type FeedbackEvent,
  type FeedbackHandlers,
} from "@/lib/okui/feedback";
import {
  configureSound,
  prepareSound,
  type PlayOptions,
  type Sound,
} from "@/lib/okui/sound-engine";
import { sounds, type SoundName } from "@/lib/okui/sounds";

/** A sound for an event: one of the library by name, one of your own, or false for silence. */
export type SoundChoice = SoundName | Sound | false;

/** The sound each feedback event plays. `toggle` may name one sound for on and one for off. */
export type SoundMap = {
  [Event in FeedbackEvent]?: Event extends "toggle"
    ? SoundChoice | { on: SoundChoice; off: SoundChoice }
    : SoundChoice;
};

/** What OKUI plays for each thing a component reports, until you say otherwise. */
export const DEFAULT_SOUND_MAP = {
  press: "tap",
  toggle: { on: "toggleOn", off: "toggleOff" },
  select: "select",
  drag: "tick",
  open: "open",
  close: "close",
  success: "success",
  error: "error",
  warning: "warning",
  notify: "notify",
  dismiss: "dismiss",
} as const satisfies SoundMap;

export interface SoundSettings {
  /** False silences every OKUI sound under the provider. */
  enabled: boolean;
  /** 0 to 1, scales every OKUI sound under the provider. */
  volume: number;
}

const SoundContext = createContext<SoundSettings>({ enabled: false, volume: 1 });

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(notify: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/** True while the person's system asks for reduced motion. False on the server. */
function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

function resolve(choice: SoundChoice | undefined): Sound | undefined {
  if (!choice) return undefined;
  return typeof choice === "string" ? sounds[choice] : choice;
}

/**
 * The sound a feedback event should play, or undefined for silence. A change made by an agent is
 * silent: nobody is at the keyboard to be answered.
 */
export function soundFor(
  map: SoundMap,
  event: FeedbackEvent,
  detail: FeedbackDetail,
): Sound | undefined {
  if (detail.source === "agent") return undefined;
  const choice = map[event];
  if (event === "toggle" && choice && typeof choice === "object" && !("play" in choice)) {
    return resolve(detail.on === false ? choice.off : choice.on);
  }
  return resolve(choice as SoundChoice | undefined);
}

/**
 * The feedback handlers that play sounds, for a `FeedbackProvider` of your own: merge them with
 * handlers for haptics or analytics. Silent outside a `SoundProvider`.
 */
export function useSoundHandlers(map?: SoundMap): FeedbackHandlers {
  const settings = useContext(SoundContext);
  const latest = useRef({ settings, map });
  useEffect(() => {
    latest.current = { settings, map };
  });
  return useMemo(() => {
    const handlers: FeedbackHandlers = {};
    for (const event of Object.keys(DEFAULT_SOUND_MAP) as FeedbackEvent[]) {
      handlers[event] = (detail: FeedbackDetail) => {
        const { settings: current, map: custom } = latest.current;
        if (!current.enabled || current.volume <= 0) return;
        // The page-wide level is applied once, at the output of the engine.
        soundFor({ ...DEFAULT_SOUND_MAP, ...custom }, event, detail)?.play();
      };
    }
    return handlers;
  }, []);
}

export interface SoundProviderProps {
  /**
   * Turns the sounds on. The provider is how a project opts in, so this is true by default; hold
   * it in state to give the person a switch.
   */
  enabled?: boolean;
  /** 0 to 1, scales every sound. Default: 1. */
  volume?: number;
  /** Silences everything while the system asks for reduced motion. Default: true. */
  muteOnReducedMotion?: boolean;
  /** Replaces the sound of an event, or silences it with `false`. */
  sounds?: SoundMap;
  /** Other feedback handlers, such as haptics, called alongside the sounds. */
  handlers?: FeedbackHandlers;
  children: ReactNode;
}

/**
 * Opts the components under it into sound. They report what a person did through the feedback
 * seam, a press, a switch turned on, a dialog opened, and this plays the matching sound. Without
 * a provider every component stays silent. Nothing plays on the server or before the person has
 * used the page.
 */
export function SoundProvider({
  enabled = true,
  volume = 1,
  muteOnReducedMotion = true,
  sounds: custom,
  handlers: extra,
  children,
}: SoundProviderProps) {
  const reduced = useReducedMotion();
  const on = enabled && !(muteOnReducedMotion && reduced);
  const level = Math.min(1, Math.max(0, volume));
  const settings = useMemo(() => ({ enabled: on, volume: level }), [on, level]);

  // The page-wide level, so `sounds.tap.play()` called outside React obeys it too.
  useEffect(() => {
    configureSound(settings);
    return () => configureSound({ enabled: true, volume: 1 });
  }, [settings]);

  // Warm the audio context on the first gesture, so the first sound is not lost.
  useEffect(() => (on ? prepareSound() : undefined), [on]);

  return (
    <SoundContext.Provider value={settings}>
      <SoundFeedback map={custom} extra={extra}>
        {children}
      </SoundFeedback>
    </SoundContext.Provider>
  );
}

function SoundFeedback({
  map,
  extra,
  children,
}: {
  map: SoundMap | undefined;
  extra: FeedbackHandlers | undefined;
  children: ReactNode;
}) {
  const own = useSoundHandlers(map);
  const handlers = useMemo<FeedbackHandlers>(() => {
    const merged: FeedbackHandlers = {};
    for (const event of Object.keys(own) as FeedbackEvent[]) {
      const first = own[event] as ((detail: FeedbackDetail) => void) | undefined;
      const second = extra?.[event] as ((detail: FeedbackDetail) => void) | undefined;
      merged[event] = (detail: FeedbackDetail) => {
        first?.(detail);
        second?.(detail);
      };
    }
    return merged;
  }, [own, extra]);
  // The other handlers keep running while the sounds are off: only the sounds follow `enabled`.
  return <FeedbackProvider handlers={handlers}>{children}</FeedbackProvider>;
}

/** The settings in force: whether sounds are on and how loud. Off outside a provider. */
export function useSoundSettings(): SoundSettings {
  return useContext(SoundContext);
}

export interface UseSoundOptions {
  /** False makes `play` do nothing. */
  enabled?: boolean;
  /** 0 to 1 for this sound, on top of the provider's volume. */
  volume?: number;
}

/**
 * A stable `play()` for one sound, for the moments no component reports: a result that arrives
 * later, a drop, a timer. It does nothing outside a `SoundProvider`, while sounds are off, and on
 * the server.
 */
export function useSound(
  sound: Sound | SoundName,
  { enabled = true, volume = 1 }: UseSoundOptions = {},
) {
  const settings = useContext(SoundContext);
  const latest = useRef({ settings, sound, enabled, volume });
  useEffect(() => {
    latest.current = { settings, sound, enabled, volume };
  });
  return useCallback((options?: PlayOptions) => {
    const current = latest.current;
    if (!current.enabled || !current.settings.enabled || current.settings.volume <= 0) return;
    const chosen = typeof current.sound === "string" ? sounds[current.sound] : current.sound;
    // The page-wide level is applied once, at the output of the engine.
    chosen.play({ ...options, volume: (options?.volume ?? 1) * current.volume });
  }, []);
}
