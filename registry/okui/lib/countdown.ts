// SPDX-License-Identifier: Apache-2.0

/** The units a countdown can show, from the largest to the smallest. */
export type CountdownUnit = "days" | "hours" | "minutes" | "seconds";

/** A moment: a `Date`, epoch milliseconds, or text such as `2026-10-06T10:00:00+03:00`. */
export type CountdownTarget = Date | number | string;

/** One unit of a split time: `{ unit: "minutes", value: 4 }`. */
export type CountdownPart = { unit: CountdownUnit; value: number };

export const COUNTDOWN_UNITS: readonly CountdownUnit[] = ["days", "hours", "minutes", "seconds"];

const UNIT_SECONDS: Record<CountdownUnit, number> = {
  days: 86_400,
  hours: 3_600,
  minutes: 60,
  seconds: 1,
};

/** How many seconds one unit is. */
export function unitSeconds(unit: CountdownUnit): number {
  return UNIT_SECONDS[unit];
}

/** The units in their order, from the largest, without repeats. An empty list means all four. */
export function normalizeUnits(units?: readonly CountdownUnit[]): CountdownUnit[] {
  const wanted = new Set(units ?? []);
  const list = COUNTDOWN_UNITS.filter((unit) => wanted.has(unit));
  return list.length > 0 ? list : [...COUNTDOWN_UNITS];
}

// A date and time with no offset: `2026-10-06`, `2026-10-06T10:00` or `2026-10-06 10:00:00.5`.
const WALL = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3})\d*)?)?)?$/;

const formatters = new Map<string, Intl.DateTimeFormat>();

// How far the zone is ahead of UTC at that moment, in milliseconds. Throws for an unknown zone.
function zoneOffset(epoch: number, timeZone: string): number {
  let format = formatters.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });
    formatters.set(timeZone, format);
  }
  const parts: Record<string, number> = {};
  for (const part of format.formatToParts(epoch)) {
    if (part.type !== "literal") parts[part.type] = Number(part.value);
  }
  const wall = Date.UTC(
    parts.year!,
    parts.month! - 1,
    parts.day!,
    parts.hour!,
    parts.minute!,
    parts.second!,
  );
  return wall - Math.floor(epoch / 1000) * 1000;
}

// The moment a wall clock reads this time in a zone. The offset is looked up twice, so a time that
// falls on the other side of a daylight saving change from the first guess still lands right.
function wallToEpoch(wall: number, timeZone: string): number {
  const first = wall - zoneOffset(wall, timeZone);
  return wall - zoneOffset(first, timeZone);
}

/**
 * A target as epoch milliseconds, or `NaN` when it cannot be read. Numbers are epoch milliseconds
 * and a `Date` is itself. Text with an offset (`Z` or `+03:00`) is exact. Text without one is a
 * wall time in `timeZone` (an IANA name such as `Asia/Riyadh`) when you give it, and in the
 * device's own zone when you do not, so give an offset or a zone for every visitor to count to the
 * same moment.
 */
export function toEpoch(target: CountdownTarget, timeZone?: string): number {
  if (target instanceof Date) return target.getTime();
  if (typeof target === "number") return target;
  const text = target.trim();
  const wall = WALL.exec(text);
  if (!wall) return Date.parse(text);
  const [, year, month, day, hour = "0", minute = "0", second = "0", milli = "0"] = wall;
  const fields = [year, month, day, hour, minute, second].map(Number) as [
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  const ms = Number(milli.padEnd(3, "0"));
  if (!timeZone) {
    return new Date(
      fields[0],
      fields[1] - 1,
      fields[2],
      fields[3],
      fields[4],
      fields[5],
      ms,
    ).getTime();
  }
  try {
    const utc = Date.UTC(fields[0], fields[1] - 1, fields[2], fields[3], fields[4], fields[5], ms);
    return wallToEpoch(utc, timeZone);
  } catch {
    return Number.NaN;
  }
}

/**
 * A time as its units, largest first. The largest unit takes everything the units above it would
 * have held, so with no days, hours can pass 24. The smallest unit drops what is below it.
 */
export function splitSeconds(total: number, units?: readonly CountdownUnit[]): CountdownPart[] {
  let rest = Math.max(0, Math.floor(total));
  return normalizeUnits(units).map((unit) => {
    const value = Math.floor(rest / UNIT_SECONDS[unit]);
    rest -= value * UNIT_SECONDS[unit];
    return { unit, value };
  });
}

/** The parts without the leading ones that are zero. The smallest unit always stays. */
export function trimLeadingZeros(parts: readonly CountdownPart[]): CountdownPart[] {
  let first = 0;
  while (first < parts.length - 1 && parts[first]!.value === 0) first++;
  return parts.slice(first);
}

/** A number with at least `width` digits: `pad(4, 2)` is `"04"`. */
export function pad(value: number, width = 2): string {
  return String(Math.max(0, Math.floor(value))).padStart(width, "0");
}

/** `02:03:04`: every part padded and joined with `separator`. */
export function formatClock(parts: readonly CountdownPart[], separator = ":", width = 2): string {
  return parts.map((part) => pad(part.value, width)).join(separator);
}

/** An ISO 8601 duration, such as `PT3H4M5S`, for the `datetime` of a `<time>` element. */
export function toDuration(totalSeconds: number): string {
  const total = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3_600);
  const minutes = Math.floor((total % 3_600) / 60);
  const seconds = total % 60;
  const date = days ? `${days}D` : "";
  const time = `${hours ? `${hours}H` : ""}${minutes ? `${minutes}M` : ""}${
    seconds || (!date && !hours && !minutes) ? `${seconds}S` : ""
  }`;
  return `P${date}${time ? `T${time}` : ""}`;
}

/**
 * A clock that follows the server's. Give it the server's time as it was when the page was made;
 * it returns a function for the `now` option that adds the difference between the two clocks.
 */
export function serverClock(
  serverNow: CountdownTarget,
  received: number = Date.now(),
): () => number {
  const offset = toEpoch(serverNow) - received;
  return () => Date.now() + offset;
}

/** What the engine needs to know. The target is already epoch milliseconds. */
export type CountdownConfig = {
  /** The moment to count to, in epoch milliseconds of the `now` clock. */
  to?: number;
  /** Seconds to count when there is no target. */
  duration?: number;
  /** Keep counting up past zero instead of stopping there. */
  overtime?: boolean;
  /** The smallest unit shown. Updates and `onTick` happen at its pace. */
  granularity?: CountdownUnit;
  now?: () => number;
  onTick?: (seconds: number) => void;
  onComplete?: () => void;
};

export type CountdownStatus = "idle" | "running" | "paused" | "complete";

export type CountdownSnapshot = {
  /** False until the engine has begun in the browser; the server and hydration see false. */
  ready: boolean;
  status: CountdownStatus;
  /**
   * Whole seconds in the smallest unit shown: remaining while counting down, and negative past
   * zero with `overtime`. `undefined` until a target time can be read.
   */
  seconds: number | undefined;
  /** The count has reached zero. */
  complete: boolean;
  /** It is past zero and counting up. */
  late: boolean;
};

/** The timers and the page the engine uses, so a test can stand in for them. */
export type CountdownEnvironment = {
  now: () => number;
  setTimer: (run: () => void, delay: number) => unknown;
  clearTimer: (handle: unknown) => void;
  hidden: () => boolean;
};

const BROWSER: CountdownEnvironment = {
  now: () => Date.now(),
  setTimer: (run, delay) => setTimeout(run, delay),
  clearTimer: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
  hidden: () => typeof document !== "undefined" && document.visibilityState === "hidden",
};

// The longest delay a timer takes.
const MAX_DELAY = 2 ** 31 - 1;

/**
 * The clock of a countdown, with no React in it. It never subtracts from a stored number: every
 * wake-up reads the clock and compares it with the moment it counts to, so a tab that slept or a
 * timer that ran late shows the right time at once. It wakes only when the shown value changes,
 * and only once, at the end, while the page is hidden.
 */
export class CountdownEngine {
  private config: CountdownConfig;
  private env: CountdownEnvironment;
  private phase: "idle" | "running" | "complete" = "idle";
  private paused = false;
  private deadline = Number.NaN;
  private frozen = Number.NaN;
  private timer: unknown;
  private lastTick: number | undefined;
  private listeners = new Set<() => void>();
  private snapshot: CountdownSnapshot;
  private serverSnapshot: CountdownSnapshot;

  constructor(config: CountdownConfig = {}, env: Partial<CountdownEnvironment> = {}) {
    this.config = config;
    this.env = { ...BROWSER, ...env };
    // The server has no clock to trust, so what it renders must be something the browser agrees
    // with: the whole duration, or nothing when the count is toward a moment.
    this.serverSnapshot = {
      ready: false,
      status: "idle",
      seconds:
        config.duration === undefined ? undefined : this.round(config.duration * 1000, "running"),
      complete: false,
      late: false,
    };
    this.snapshot = this.serverSnapshot;
  }

  /** Replaces the options. Callbacks and the clock are read each time they are used. */
  configure(config: CountdownConfig) {
    this.config = config;
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.snapshot;

  getServerSnapshot = () => this.serverSnapshot;

  private now(): number {
    return (this.config.now ?? this.env.now)();
  }

  private get step(): number {
    return unitSeconds(this.config.granularity ?? "seconds");
  }

  // The value shown for a time in milliseconds: whole units of the smallest unit, rounded up while
  // counting down so zero is shown only once the time has come. Past zero, with `overtime`, it
  // counts up (as a negative number); without it, it stays at zero.
  private round(ms: number, phase: "idle" | "running" | "complete"): number {
    const step = this.step;
    if (ms > 0) return Math.ceil(ms / 1000 / step) * step;
    if (phase === "complete" && this.config.overtime)
      return -Math.floor(-ms / 1000 / step) * step || 0;
    return 0;
  }

  private idleMs(): number {
    const { duration, to } = this.config;
    if (duration !== undefined) return duration * 1000;
    if (to !== undefined && Number.isFinite(to)) return to - this.now();
    return Number.NaN;
  }

  /** Milliseconds left, exactly, as of now. Negative once past the moment. `NaN` with no target. */
  remaining = (): number => {
    if (this.paused) return this.frozen;
    if (this.phase === "idle") return this.idleMs();
    return this.deadline - this.now();
  };

  private publish(): boolean {
    const ms = this.remaining();
    const seconds = Number.isNaN(ms) ? undefined : this.round(ms, this.phase);
    const status: CountdownStatus = this.paused ? "paused" : this.phase;
    const complete = this.phase === "complete";
    const late = complete && Boolean(this.config.overtime);
    const current = this.snapshot;
    if (
      current.ready &&
      current.status === status &&
      current.seconds === seconds &&
      current.complete === complete &&
      current.late === late
    ) {
      return false;
    }
    this.snapshot = { ready: true, status, seconds, complete, late };
    for (const listener of [...this.listeners]) listener();
    return true;
  }

  private clear() {
    if (this.timer !== undefined) this.env.clearTimer(this.timer);
    this.timer = undefined;
  }

  // Reads the clock, publishes what it shows, and sleeps until that changes.
  private tick() {
    this.clear();
    if (this.paused || this.phase === "idle") return;
    const ms = this.deadline - this.now();
    let finished = false;
    if (this.phase === "running" && ms <= 0) {
      this.phase = "complete";
      finished = true;
    }
    this.publish();
    const seconds = this.snapshot.seconds;
    if (seconds !== undefined && seconds !== this.lastTick) {
      this.lastTick = seconds;
      this.config.onTick?.(seconds);
    }
    if (finished) this.config.onComplete?.();
    this.schedule(ms);
  }

  private schedule(ms: number) {
    const overtime = this.phase === "complete";
    if (overtime && !this.config.overtime) return;
    const hidden = this.env.hidden();
    let delay: number;
    if (!overtime && hidden) {
      // Nobody sees the digits, so sleep until the end.
      delay = Math.min(ms, MAX_DELAY);
    } else if (overtime && hidden) {
      return;
    } else {
      const span = this.step * 1000;
      delay = overtime ? span - (-ms % span) : ((ms - 1) % span) + 1;
    }
    this.timer = this.env.setTimer(() => this.tick(), delay);
  }

  /** Reads the clock now. Call it when the page becomes visible again. */
  sync = () => {
    this.tick();
  };

  /** Starts a count: from zero seconds elapsed, or from the target. Resumes a paused one. */
  start = () => {
    if (this.paused) return this.resume();
    if (this.phase !== "idle") return;
    const now = this.now();
    const { duration, to } = this.config;
    const deadline = duration !== undefined ? now + duration * 1000 : (to ?? Number.NaN);
    if (!Number.isFinite(deadline)) return;
    this.deadline = deadline;
    // A moment already past is complete from the start, and does not call `onComplete`.
    this.phase = deadline - now <= 0 ? "complete" : "running";
    this.lastTick = undefined;
    this.tick();
  };

  /** Stops the clock where it is. A count to a moment ends later by as long as it stays paused. */
  pause = () => {
    if (this.paused || this.phase === "idle") return;
    if (this.phase === "complete" && !this.config.overtime) return;
    this.frozen = this.deadline - this.now();
    this.paused = true;
    this.clear();
    this.publish();
  };

  /** Continues a paused count from where it stopped. */
  resume = () => {
    if (!this.paused) return;
    this.deadline = this.now() + this.frozen;
    this.paused = false;
    this.tick();
  };

  /** Back to the start, not counting. Shows the whole duration, or the time until the target. */
  reset = () => {
    this.clear();
    this.phase = "idle";
    this.paused = false;
    this.deadline = Number.NaN;
    this.frozen = Number.NaN;
    this.lastTick = undefined;
    this.publish();
  };

  /** Starts over from the beginning. */
  restart = () => {
    this.reset();
    this.start();
  };

  /** Begins in the browser: resets, and starts unless told not to. */
  begin(autoStart: boolean) {
    this.reset();
    if (autoStart) this.start();
  }

  /** Stops the timer. The state stays, so a remount begins again. */
  stop() {
    this.clear();
  }
}
