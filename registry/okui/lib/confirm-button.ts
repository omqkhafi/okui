// SPDX-License-Identifier: Apache-2.0

/**
 * The parts of Confirm Button that need no React: which face is shown after which event, and the
 * timer that returns an unanswered question to rest. Keeping them here lets a test move the clock
 * by hand and check the rules without a browser.
 */

/**
 * The faces of a Confirm Button: at rest, asking, counting down to the action, working, finished,
 * and failed.
 */
export type ConfirmFace = "idle" | "confirming" | "counting" | "pending" | "done" | "error";

export type ConfirmEvent =
  /** The first button was pressed, or `open` became true. */
  | "open"
  /** Cancel, Escape, a press outside, the focus leaving, or the timeout. */
  | "cancel"
  /** The question was answered yes, and a countdown starts before the action. */
  | "begin"
  /** The question was answered yes, or the countdown ended or was cut short. */
  | "confirm"
  /** The action returned, or its promise resolved. */
  | "resolve"
  /** The promise rejected. */
  | "reject"
  /** Undo was pressed on the result. */
  | "undo"
  /** Retry was pressed on the error. */
  | "retry"
  /** The result or the error ran out of time, or was dismissed. */
  | "dismiss";

/**
 * The face after an event. An event that makes no sense for the face it meets changes nothing, and
 * that is what stops a second press on Confirm from running the action twice: once the face is
 * `pending`, another `confirm` has nowhere to go.
 */
export function nextFace(face: ConfirmFace, event: ConfirmEvent): ConfirmFace {
  switch (face) {
    case "idle":
      return event === "open" ? "confirming" : face;
    case "confirming":
      if (event === "confirm") return "pending";
      if (event === "begin") return "counting";
      return event === "cancel" ? "idle" : face;
    case "counting":
      if (event === "confirm") return "pending";
      return event === "cancel" ? "idle" : face;
    case "pending":
      if (event === "resolve") return "done";
      return event === "reject" ? "error" : face;
    case "done":
      if (event === "undo") return "pending";
      return event === "dismiss" ? "idle" : face;
    case "error":
      if (event === "retry") return "pending";
      return event === "dismiss" || event === "cancel" ? "idle" : face;
  }
}

/**
 * How long a press on Confirm is ignored after the question opens. The question appears under the
 * pointer that just pressed the first button, so a double click would answer yes by accident.
 */
export const OPEN_GUARD_MS = 280;

/** How long Confirm must be held, in milliseconds, when `holdToConfirm` is on and gives no time. */
export const HOLD_DEFAULT_MS = 1000;

/** Seconds a countdown counts when `countdown` is `true` and gives no number. */
export const COUNTDOWN_DEFAULT_S = 3;

/** The seconds to count down from the option: off, the default, or the number given (whole). */
export function resolveCountdown(value: boolean | number | undefined): number {
  if (value === undefined || value === false) return 0;
  if (value === true) return COUNTDOWN_DEFAULT_S;
  return Number.isFinite(value) && value >= 1 ? Math.floor(value) : 0;
}

/** How long an unanswered question, and an error, stay before the control returns to rest. */
export const TIMEOUT_DEFAULT_MS = 6000;

/** How long the result face stays, with and without an Undo on it. */
export const RESULT_DEFAULT_MS = 2500;
export const RESULT_UNDO_DEFAULT_MS = 6000;

/**
 * A time option as milliseconds, where `0`, `false`, a negative number and anything that is not a
 * number all mean "never": the face stays until the person answers.
 */
export function resolveTime(value: number | false | undefined, fallback: number): number {
  if (value === undefined) return fallback;
  if (value === false) return 0;
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** How long to hold, in milliseconds, from the option: `true` is the default, a number is itself. */
export function resolveHold(value: boolean | number | undefined): number {
  if (value === undefined || value === false) return 0;
  if (value === true) return HOLD_DEFAULT_MS;
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export type TimerEnvironment = {
  now: () => number;
  setTimer: (run: () => void, delay: number) => unknown;
  clearTimer: (id: unknown) => void;
};

const BROWSER: TimerEnvironment = {
  now: () => Date.now(),
  setTimer: (run, delay) => setTimeout(run, delay),
  clearTimer: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
};

/**
 * One timeout that several things can hold at once: the pointer resting on the control, the
 * focus of a keyboard user, a hidden tab, a hold in progress. It counts only while nothing holds
 * it, keeps what is left, and runs out once, at the moment the sum of the time it counted reaches
 * the length. It reads the clock rather than adding up ticks, so a timer that fires late still
 * ends on time.
 */
export class PausableTimer {
  private env: TimerEnvironment;
  private length = 0;
  private left = 0;
  private startedAt = 0;
  private id: unknown;
  private onEnd: (() => void) | undefined;
  private reasons = new Set<string>();
  private listeners = new Set<(paused: boolean) => void>();
  private active = false;

  constructor(env: Partial<TimerEnvironment> = {}) {
    this.env = { ...BROWSER, ...env };
  }

  /** Starts counting `ms` from now. A start with no time stops the timer. */
  start(ms: number, onEnd: () => void) {
    this.stop();
    if (!(ms > 0)) return;
    this.active = true;
    this.length = ms;
    this.left = ms;
    this.onEnd = onEnd;
    if (this.reasons.size === 0) this.run();
    this.emit();
  }

  /** Stops it without running the end. The holds stay as they are. */
  stop() {
    this.clear();
    this.active = false;
    this.onEnd = undefined;
    this.left = 0;
  }

  /** Holds it for a reason. Holding twice for the same reason is one hold. */
  hold(reason: string) {
    const was = this.paused;
    this.reasons.add(reason);
    if (this.active && !was) {
      this.left = this.remaining;
      this.clear();
      this.emit();
    }
  }

  /** Lets go of a reason. It counts again once no reason is left. */
  release(reason: string) {
    if (!this.reasons.delete(reason)) return;
    if (this.active && this.reasons.size === 0) {
      this.run();
      this.emit();
    }
  }

  /** Milliseconds left, as of now. */
  get remaining(): number {
    if (!this.active) return 0;
    if (this.id === undefined) return this.left;
    return Math.max(0, this.left - (this.env.now() - this.startedAt));
  }

  /** The whole length it was started with. */
  get duration(): number {
    return this.length;
  }

  /** True while a start is waiting to run out, held or not. */
  get running(): boolean {
    return this.active;
  }

  /** True while something holds it. */
  get paused(): boolean {
    return this.reasons.size > 0;
  }

  /** Called when it is held or let go, with whether it is now held. */
  listen(listener: (paused: boolean) => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private run() {
    this.startedAt = this.env.now();
    this.id = this.env.setTimer(() => {
      this.id = undefined;
      this.left = 0;
      this.active = false;
      const end = this.onEnd;
      this.onEnd = undefined;
      end?.();
    }, this.left);
  }

  private clear() {
    if (this.id !== undefined) this.env.clearTimer(this.id);
    this.id = undefined;
  }

  private emit() {
    for (const listener of this.listeners) listener(this.paused);
  }
}

/** The part of a hold that is done, from 0 to 1, for a hold that began `elapsed` ms ago. */
export function holdProgress(elapsed: number, duration: number): number {
  if (!(duration > 0)) return 1;
  return Math.min(1, Math.max(0, elapsed / duration));
}

/** Whether a press on Confirm is too soon after the question opened to count. */
export function tooSoon(openedAt: number, now: number): boolean {
  return now - openedAt < OPEN_GUARD_MS;
}
