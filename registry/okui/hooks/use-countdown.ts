// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import {
  CountdownEngine,
  toEpoch,
  type CountdownStatus,
  type CountdownTarget,
  type CountdownUnit,
} from "@/lib/okui/countdown";

type UseCountdownOptions = {
  /** The moment to count to: a `Date`, epoch milliseconds, or text such as an ISO date. */
  to?: CountdownTarget;
  /** The zone (an IANA name such as `Asia/Riyadh`) that text with no offset is written in. */
  timeZone?: string;
  /** Seconds to count, from the moment it starts, when there is no `to`. */
  duration?: number;
  /** Starts when it mounts. Default true. With false it waits for `start()`. */
  autoStart?: boolean;
  /** At zero, keeps going and counts the time since, instead of stopping. */
  overtime?: boolean;
  /**
   * The smallest unit you show. The clock wakes, and `onTick` is called, once for each change of
   * that unit, so a countdown in minutes does not wake every second. Default `"seconds"`.
   */
  granularity?: CountdownUnit;
  /**
   * The clock, in epoch milliseconds. Default `Date.now`. Give one that follows your server when
   * the device's clock cannot be trusted; see `serverClock`.
   */
  now?: () => number;
  /** Called with the new value each time it changes: whole seconds, negative past zero. */
  onTick?: (seconds: number) => void;
  /** Called once when the count reaches zero while it is running. */
  onComplete?: () => void;
};

type CountdownController = {
  /** `idle` before it starts, then `running`, `paused`, and `complete` at zero. */
  status: CountdownStatus;
  /**
   * What the clock shows, in whole seconds of the smallest unit: the time remaining, and negative
   * once past zero with `overtime`. `undefined` until a target time can be read.
   */
  seconds: number | undefined;
  /** True once it is running in the browser. False on the server and while hydrating. */
  ready: boolean;
  /** The count has reached zero. */
  complete: boolean;
  /** It is past zero and counting up. */
  late: boolean;
  /** Starts it, or continues a paused one. */
  start: () => void;
  pause: () => void;
  resume: () => void;
  /** Back to the start, not counting. */
  reset: () => void;
  /** Back to the start, counting. */
  restart: () => void;
  /** Milliseconds left right now, to the millisecond, and negative past zero. */
  remaining: () => number;
};

/**
 * The clock of a countdown, and a controller for it. Pass the result to a `Countdown`, or read
 * `seconds` to draw your own. It counts by reading the clock each time it wakes and comparing it
 * with the moment it counts to, so a sleeping tab or a late timer never makes it drift, and it
 * reads the clock again when the tab becomes visible. On the server it gives a fixed value, so the
 * page hydrates without a mismatch, and starts counting once it has mounted.
 */
function useCountdown(options: UseCountdownOptions = {}): CountdownController {
  const {
    to,
    timeZone,
    duration,
    autoStart = true,
    overtime,
    granularity,
    now,
    onTick,
    onComplete,
  } = options;
  const epoch = to === undefined ? undefined : toEpoch(to, timeZone);
  const config = { to: epoch, duration, overtime, granularity, now, onTick, onComplete };
  const [engine] = React.useState(() => new CountdownEngine(config));

  // The callbacks and the clock are the latest ones, without the count starting over.
  React.useEffect(() => {
    engine.configure(config);
  });

  const snapshot = React.useSyncExternalStore(
    engine.subscribe,
    engine.getSnapshot,
    engine.getServerSnapshot,
  );

  // A new target or duration starts over. This is also where the first start happens.
  const autoStartRef = React.useRef(autoStart);
  React.useEffect(() => {
    autoStartRef.current = autoStart;
  });
  React.useEffect(() => {
    engine.begin(autoStartRef.current);
    return () => engine.stop();
  }, [engine, epoch, duration]);

  // The shown value or the end may have changed with these, so read the clock again.
  React.useEffect(() => {
    if (engine.getSnapshot().ready) engine.sync();
  }, [engine, overtime, granularity]);

  // A tab that was hidden wakes up once and reads the clock, with no wait for its next timer.
  React.useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") engine.sync();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onVisible);
    };
  }, [engine]);

  return React.useMemo(
    () => ({
      ...snapshot,
      start: engine.start,
      pause: engine.pause,
      resume: engine.resume,
      reset: engine.reset,
      restart: engine.restart,
      remaining: engine.remaining,
    }),
    [engine, snapshot],
  );
}

export { useCountdown };
export type { CountdownController, UseCountdownOptions };
