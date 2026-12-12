// SPDX-License-Identifier: Apache-2.0

import type { Messages } from "@/lib/okui/messages";

/**
 * The parts of Undo Toast that need no React: the batch of removals that wait for their time to
 * run out, the countdown that stops and goes on with what remains, and the rules for what runs when.
 * Keeping them here lets a test move the clock by hand and check every rule without a browser.
 *
 * The idea is to defer, not to do and reverse. A removal is only *pending*: the list hides it, and
 * nothing has happened to the data. When the time is up, the person closes the toast, a newer batch
 * replaces it, or the page is closed, the batch is committed. Undo drops the batch, and the list shows
 * the rows again where they were, because they never moved.
 */

/** What a removal is called: the built-in kinds have words of their own, any other is a string. */
export type UndoKind = "delete" | "archive" | "move" | "remove" | (string & {});

/** One removal that waits for its time to run out. */
export type UndoEntry<T = unknown> = {
  /** Identifies the row, so a second removal of it joins the first instead of counting twice. */
  key: string;
  /** What was done to it. Entries of different kinds in one batch read "1 archived and 2 deleted". */
  kind: UndoKind;
  /** What was removed, for `onCommit` and `onUndo` to act on. */
  item: T;
  /** Where it was in the list, for a handler that puts it back by hand. */
  index?: number;
  /** Runs when this entry is committed, alongside the controller's `onCommit`. */
  onCommit?: (entry: UndoEntry<T>) => unknown;
  /** Runs when this entry is undone, alongside the controller's `onUndo`. */
  onUndo?: (entry: UndoEntry<T>) => unknown;
};

/** What `push` takes: an entry, where `kind` may be omitted and means `"delete"`. */
export type UndoInput<T = unknown> = Omit<UndoEntry<T>, "kind"> & { kind?: UndoKind };

/**
 * Where the toast is in its life.
 * - `idle`: nothing is pending, and there is no toast.
 * - `counting`: removals are waiting, and the time is running or held.
 * - `undoing`: Undo was pressed and its handler has not settled.
 * - `undone`: the batch was restored; the toast says so for a moment.
 * - `failed`: a commit failed and the rows are back; the toast says so until it is closed.
 */
export type UndoPhase = "idle" | "counting" | "undoing" | "undone" | "failed";

/** Which handler failed, for a message. */
export type UndoError = "undo" | "commit";

export type UndoState<T = unknown> = {
  phase: UndoPhase;
  /** The batch: waiting while `counting` and `undoing`, restored while `undone`, back in the list while `failed`. */
  entries: readonly UndoEntry<T>[];
  /** The time of one window, in ms. `Infinity` is a window with no end. */
  duration: number;
  /** Whether something holds the countdown. */
  paused: boolean;
  /** Why the last handler failed, until the next action. */
  error: UndoError | null;
  /** Goes up whenever the window refills, so a ring can start again and a count can nudge. */
  generation: number;
};

export type UndoPolicy =
  /** A removal joins the batch that is waiting, and the window refills. */
  | "batch"
  /** A removal commits the batch that is waiting at once, and starts a batch of its own. */
  | "replace";

/** A clock and a timer queue, for a test to replace. */
export type UndoEnv = {
  now: () => number;
  setTimer: (run: () => void, delay: number) => unknown;
  clearTimer: (id: unknown) => void;
};

export type UndoOptions<T = unknown> = {
  /** How long a removal can be undone, in ms. Default 6000. `Infinity` never runs out; `0` commits at once. */
  duration?: number;
  /** What a removal does when another batch is waiting. Default `"batch"`. */
  policy?: UndoPolicy;
  /** Runs for every removal as it is made, for an optimistic update. Pair it with `onUndo`. */
  onRemove?: (entries: readonly UndoEntry<T>[]) => void;
  /** Runs for the whole batch when its time is up. A rejection brings the rows back. */
  onCommit?: (entries: readonly UndoEntry<T>[]) => unknown;
  /** Runs for the whole batch on Undo. A rejection keeps the rows removed and the toast open. */
  onUndo?: (entries: readonly UndoEntry<T>[]) => unknown;
  /** Runs after a commit that failed, with why. */
  onCommitError?: (error: unknown, entries: readonly UndoEntry<T>[]) => void;
  /** Runs after an Undo that failed, with why. */
  onUndoError?: (error: unknown, entries: readonly UndoEntry<T>[]) => void;
  /** Whether the batch is committed when the page is closed. Default `true`. */
  flushOnLeave?: boolean;
  /** The clock and the timers, for a test. */
  env?: UndoEnv;
};

/** How long the "restored" face stays. */
export const RESTORED_MS = 2200;
/** The default time to undo, in ms. */
export const UNDO_DEFAULT_MS = 6000;

const realEnv: UndoEnv = {
  now: () => Date.now(),
  setTimer: (run, delay) => setTimeout(run, delay),
  clearTimer: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
};

/** A time option as ms: `Infinity` is kept, and anything that is not a number falls back. */
export function resolveDuration(value: number | undefined, fallback = UNDO_DEFAULT_MS): number {
  if (value === undefined || Number.isNaN(value)) return fallback;
  if (value === Infinity) return Infinity;
  return Math.max(0, value);
}

/** The entries by kind, in the order the kinds first appear: `[["archive", 1], ["delete", 2]]`. */
export function countByKind<T>(entries: readonly UndoEntry<T>[]): [UndoKind, number][] {
  const counts = new Map<UndoKind, number>();
  for (const entry of entries) counts.set(entry.kind, (counts.get(entry.kind) ?? 0) + 1);
  return [...counts];
}

/** Whole seconds to show: rounded up, so the last second reads 1 and never 0 while it counts. */
export function secondsRemaining(remaining: number): number {
  return remaining === Infinity ? Infinity : Math.max(0, Math.ceil(remaining / 1000));
}

/** The fraction of the window that remains, from 1 down to 0. A window with no end stays full. */
export function progressRemaining(remaining: number, duration: number): number {
  if (duration === Infinity || remaining === Infinity) return 1;
  if (duration <= 0) return 0;
  return Math.min(1, Math.max(0, remaining / duration));
}

/**
 * What the toast says of a batch: "3 items deleted", or "1 item archived and 2 items deleted" when
 * the kinds differ. `noun` counts the thing in your own words, a function of how many.
 */
export function summarize<T>(
  entries: readonly UndoEntry<T>[],
  messages: Pick<Messages, "undoToastItems" | "undoToastDone" | "undoToastJoin">,
  noun?: (n: number) => string,
): string {
  const items = noun ?? messages.undoToastItems;
  return messages.undoToastJoin(
    countByKind(entries).map(([kind, n]) => messages.undoToastDone(kind, items(n))),
  );
}

// What attach() needs of a window: events, and a document that says whether it is hidden.
type Target = {
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
  document?: {
    visibilityState?: string;
    addEventListener: (type: string, listener: () => void) => void;
    removeEventListener: (type: string, listener: () => void) => void;
  };
};

// A hold that belongs to the page, not to the toast: it outlives one batch.
const isPageHold = (reason: string) => reason.startsWith("page-") || reason.startsWith("window-");

/**
 * A queue of removals that can be undone. Make one with `createUndoToast`, give it to an
 * `UndoToaster`, and call `push` where the person removes something.
 */
export function createUndoToast<T = unknown>(initial: UndoOptions<T> = {}) {
  let options = initial;
  const env = () => options.env ?? realEnv;

  let state: UndoState<T> = {
    phase: "idle",
    entries: [],
    duration: resolveDuration(options.duration),
    paused: false,
    error: null,
    generation: 0,
  };
  // Bumped only when the rows to hide change, so a list does not render on every pause.
  let revision = 0;
  let timer: unknown;
  let resetTimer: unknown;
  let remaining = state.duration;
  let startedAt = 0;
  const holds = new Set<string>();
  // Entries whose commit is running: still hidden, since the data has not changed yet.
  const settling = new Set<UndoEntry<T>>();
  // Removals made while Undo was running: they start a window of their own once it settles.
  let queued: UndoEntry<T>[] = [];
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of [...listeners]) listener();
  };
  const set = (next: Partial<UndoState<T>>, structural = false) => {
    state = { ...state, paused: holds.size > 0, ...next };
    if (structural) revision++;
    emit();
  };
  const clearLocalHolds = () => {
    for (const reason of [...holds]) if (!isPageHold(reason)) holds.delete(reason);
  };

  const stopTimer = () => {
    if (timer !== undefined) env().clearTimer(timer);
    timer = undefined;
  };
  const stopReset = () => {
    if (resetTimer !== undefined) env().clearTimer(resetTimer);
    resetTimer = undefined;
  };

  // Time remaining now, whether the timer runs or is held.
  const rest = () => {
    if (state.phase !== "counting") return remaining;
    if (timer === undefined || remaining === Infinity) return remaining;
    return Math.max(0, remaining - (env().now() - startedAt));
  };

  const run = () => {
    stopTimer();
    if (state.phase !== "counting" || holds.size > 0 || remaining === Infinity) return;
    startedAt = env().now();
    timer = env().setTimer(() => {
      timer = undefined;
      remaining = 0;
      void commit();
    }, remaining);
  };

  const callAll = async (
    entries: readonly UndoEntry<T>[],
    batch: ((entries: readonly UndoEntry<T>[]) => unknown) | undefined,
    each: "onCommit" | "onUndo",
  ) => {
    const jobs: unknown[] = [];
    if (batch) jobs.push(batch(entries));
    for (const entry of entries) {
      const handler = entry[each];
      if (handler) jobs.push(handler(entry));
    }
    await Promise.all(jobs);
  };

  // Commits a batch that has gone from the toast. It stays hidden until its handlers settle.
  const settle = async (entries: readonly UndoEntry<T>[]) => {
    entries.forEach((entry) => settling.add(entry));
    revision++;
    emit();
    try {
      await callAll(entries, options.onCommit, "onCommit");
      entries.forEach((entry) => settling.delete(entry));
      revision++;
      emit();
    } catch (error) {
      entries.forEach((entry) => settling.delete(entry));
      revision++;
      options.onCommitError?.(error, entries);
      if (state.phase === "counting" || state.phase === "undoing") {
        emit();
      } else {
        stopReset();
        clearLocalHolds();
        set({ phase: "failed", entries, error: "commit" }, true);
      }
    }
  };

  /** Commits the batch now: the time is up, the toast was closed, or a new batch replaces it. */
  async function commit(): Promise<void> {
    if (state.phase !== "counting") return;
    const entries = state.entries;
    stopTimer();
    clearLocalHolds();
    set({ phase: "idle", entries: [], error: null });
    await settle(entries);
  }

  // The window that follows an Undo, for what was removed while it ran.
  const startQueued = () => {
    const entries = queued;
    queued = [];
    remaining = state.duration;
    set({ phase: "counting", entries, error: null, generation: state.generation + 1 }, true);
    run();
  };

  /**
   * Puts the batch back: runs the undo handlers, and when they settle the rows are shown again. A
   * handler that rejects keeps the rows removed, says so, and starts the window again.
   */
  async function undo(): Promise<boolean> {
    if (state.phase !== "counting") return false;
    const entries = state.entries;
    stopTimer();
    set({ phase: "undoing", error: null });
    try {
      await callAll(entries, options.onUndo, "onUndo");
    } catch (error) {
      options.onUndoError?.(error, entries);
      remaining = state.duration;
      const merged = [...entries, ...queued];
      queued = [];
      set(
        { phase: "counting", entries: merged, error: "undo", generation: state.generation + 1 },
        true,
      );
      run();
      return false;
    }
    stopReset();
    clearLocalHolds();
    if (queued.length > 0) {
      startQueued();
      return true;
    }
    set({ phase: "undone", error: null }, true);
    resetTimer = env().setTimer(() => {
      resetTimer = undefined;
      if (state.phase === "undone") set({ phase: "idle", entries: [] });
    }, RESTORED_MS);
    return true;
  }

  /**
   * Hides one or more rows and starts, or refills, the window. With the `replace` policy a batch
   * that is waiting is committed first.
   */
  function push(input: UndoInput<T> | readonly UndoInput<T>[]): void {
    const list = (Array.isArray(input) ? input : [input]) as readonly UndoInput<T>[];
    const added = list.map((entry) => ({ ...entry, kind: entry.kind ?? "delete" }) as UndoEntry<T>);
    if (added.length === 0) return;
    stopReset();
    const duration = resolveDuration(options.duration);
    options.onRemove?.(added);

    if (duration === 0) {
      void settle(added);
      return;
    }
    if (state.phase === "undoing") {
      queued.push(...added);
      revision++;
      emit();
      return;
    }

    let base: readonly UndoEntry<T>[] = [];
    if (state.phase === "counting") {
      if (options.policy === "replace") {
        const waiting = state.entries;
        stopTimer();
        void settle(waiting);
      } else {
        base = state.entries;
      }
    }
    const known = new Map(base.map((entry) => [entry.key, entry]));
    for (const entry of added) known.set(entry.key, entry);
    remaining = duration;
    set(
      {
        phase: "counting",
        entries: [...known.values()],
        duration,
        error: null,
        generation: state.generation + 1,
      },
      true,
    );
    run();
  }

  /** Brings the failed batch back into the window: the rows are hidden again, and the time starts. */
  function retry(): void {
    if (state.phase !== "failed") return;
    const entries = state.entries;
    state = { ...state, phase: "idle", entries: [] };
    push(entries as UndoInput<T>[]);
  }

  /** Clears a face that has nothing more to do, or commits a batch that is still waiting. */
  function dismiss(): void {
    if (state.phase === "failed" || state.phase === "undone") {
      stopReset();
      set({ phase: "idle", entries: [], error: null }, true);
    } else if (state.phase === "counting") {
      void commit();
    }
  }

  /** Holds the countdown for a reason, such as the pointer or focus, until `resume` with it. */
  function pause(reason: string): void {
    if (holds.has(reason)) return;
    holds.add(reason);
    if (holds.size === 1) {
      if (timer !== undefined) {
        remaining = rest();
        stopTimer();
      }
      set({});
    }
  }

  /** Lets go of one reason. The countdown goes on with what remains once none is. */
  function resume(reason: string): void {
    if (!holds.delete(reason)) return;
    if (holds.size === 0) {
      run();
      set({});
    }
  }

  function pending(): Set<string> {
    const keys = new Set<string>();
    if (state.phase === "counting" || state.phase === "undoing") {
      state.entries.forEach((entry) => keys.add(entry.key));
    }
    queued.forEach((entry) => keys.add(entry.key));
    settling.forEach((entry) => keys.add(entry.key));
    return keys;
  }

  /**
   * Listens on a window while someone uses the controller: a hidden page or an inactive window
   * holds the countdown, and leaving the page commits the batch so it is not lost. Returns the
   * function that stops.
   */
  function attach(target: Target | undefined = typeof window === "undefined" ? undefined : window) {
    if (!target) return () => {};
    const doc = target.document;
    const hide = () =>
      doc?.visibilityState === "hidden" ? pause("page-hide") : resume("page-hide");
    const blur = () => pause("window-blur");
    const focus = () => resume("window-blur");
    const leave = () => {
      if (options.flushOnLeave !== false) void commit();
    };
    doc?.addEventListener("visibilitychange", hide);
    target.addEventListener("blur", blur);
    target.addEventListener("focus", focus);
    target.addEventListener("pagehide", leave);
    return () => {
      doc?.removeEventListener("visibilitychange", hide);
      target.removeEventListener("blur", blur);
      target.removeEventListener("focus", focus);
      target.removeEventListener("pagehide", leave);
      resume("page-hide");
      resume("window-blur");
    };
  }

  return {
    push,
    undo,
    /** Commits the batch now, as when the toast is closed. Resolves when its handlers settle. */
    commit,
    retry,
    dismiss,
    pause,
    resume,
    attach,
    /** Whether a row is hidden: waiting in the window, or committed and not yet settled. */
    isPending: (key: string) => pending().has(key),
    /** The keys of the rows that are hidden now. */
    pendingKeys: () => [...pending()],
    /** The time remaining in the window, in ms, as of now. */
    remaining: rest,
    getState: () => state,
    /** Goes up only when the set of hidden rows changes: what a list should render on. */
    getRevision: () => revision,
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    /** Replaces the options: the latest handlers always run, and a new duration is used by the next window. */
    configure(next: UndoOptions<T>): void {
      options = next;
      state = {
        ...state,
        duration: state.phase === "counting" ? state.duration : resolveDuration(next.duration),
      };
    },
    /** Stops the timers and drops the listeners. The batch is not committed: call `commit` first. */
    destroy(): void {
      stopTimer();
      stopReset();
      listeners.clear();
    },
  };
}

export type UndoToastController<T = unknown> = ReturnType<typeof createUndoToast<T>>;
