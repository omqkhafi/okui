// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import { UndoToaster, undoToast, useUndoToast } from "../../registry/okui/components/undo-toast";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import {
  countByKind,
  createUndoToast,
  progressRemaining,
  resolveDuration,
  RESTORED_MS,
  secondsRemaining,
  summarize,
  UNDO_DEFAULT_MS,
  type UndoEntry,
  type UndoEnv,
  type UndoOptions,
} from "../../registry/okui/lib/undo-toast";
import { root } from "./helpers/files";

const source = readFileSync(join(root, "registry/okui/components/undo-toast.tsx"), "utf8");
const lib = readFileSync(join(root, "registry/okui/lib/undo-toast.ts"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");

// A clock and a timer queue that move only when the test moves them.
function world(start = 1_000_000) {
  let time = start;
  let next = 0;
  const timers = new Map<number, { at: number; run: () => void }>();
  const env: UndoEnv = {
    now: () => time,
    setTimer: (run, delay) => {
      const id = next++;
      timers.set(id, { at: time + delay, run });
      return id;
    },
    clearTimer: (id) => {
      timers.delete(id as number);
    },
  };
  return {
    env,
    timers: () => timers.size,
    advance(ms: number) {
      const end = time + ms;
      for (;;) {
        const due = [...timers.entries()].filter(([, timer]) => timer.at <= end);
        if (due.length === 0) break;
        due.sort((a, b) => a[1].at - b[1].at);
        const [id, timer] = due[0]!;
        timers.delete(id);
        time = Math.max(time, timer.at);
        timer.run();
      }
      time = end;
    },
  };
}

type Row = { id: string };
const row = (id: string, kind?: string) => ({ key: id, item: { id }, kind });
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function setup(options: UndoOptions<Row> = {}) {
  const clock = world();
  const log: string[] = [];
  const controller = createUndoToast<Row>({
    duration: 6000,
    onCommit: (entries) => void log.push(`commit:${entries.map((e) => e.key).join(",")}`),
    onUndo: (entries) => void log.push(`undo:${entries.map((e) => e.key).join(",")}`),
    ...options,
    env: clock.env,
  });
  return { clock, log, controller };
}

describe("the numbers", () => {
  test("a duration is kept, clamped at zero, Infinity is a window with no end, and nonsense falls back", () => {
    expect(resolveDuration(2500)).toBe(2500);
    expect(resolveDuration(-5)).toBe(0);
    expect(resolveDuration(Infinity)).toBe(Infinity);
    expect(resolveDuration(undefined)).toBe(UNDO_DEFAULT_MS);
    expect(resolveDuration(Number.NaN)).toBe(UNDO_DEFAULT_MS);
  });

  test("the seconds are rounded up, so the last second reads 1 until it is over", () => {
    expect(secondsRemaining(6000)).toBe(6);
    expect(secondsRemaining(5001)).toBe(6);
    expect(secondsRemaining(1)).toBe(1);
    expect(secondsRemaining(0)).toBe(0);
    expect(secondsRemaining(Infinity)).toBe(Infinity);
  });

  test("the progress is the fraction left, from 1 to 0, and a window with no end stays full", () => {
    expect(progressRemaining(6000, 6000)).toBe(1);
    expect(progressRemaining(3000, 6000)).toBe(0.5);
    expect(progressRemaining(0, 6000)).toBe(0);
    expect(progressRemaining(9000, 6000)).toBe(1);
    expect(progressRemaining(Infinity, Infinity)).toBe(1);
  });

  test("entries are counted by kind in the order the kinds first appear", () => {
    const entries = ["archive", "delete", "archive", "delete", "delete"].map(
      (kind, index) => ({ key: String(index), kind, item: null }) as UndoEntry<null>,
    );
    expect(countByKind(entries)).toEqual([
      ["archive", 2],
      ["delete", 3],
    ]);
  });
});

describe("the words", () => {
  const entries = (...kinds: string[]) =>
    kinds.map((kind, index) => ({ key: String(index), kind, item: null }) as UndoEntry<null>);

  test("English counts one and many, per kind, and joins mixed kinds", () => {
    expect(summarize(entries("delete"), en)).toBe("1 item deleted");
    expect(summarize(entries("delete", "delete", "delete"), en)).toBe("3 items deleted");
    expect(summarize(entries("archive", "delete", "delete"), en)).toBe(
      "1 item archived and 2 items deleted",
    );
    expect(summarize(entries("move"), en)).toBe("1 item moved");
    expect(summarize(entries("remove"), en)).toBe("1 item removed");
    expect(summarize(entries("pin"), en)).toBe("1 item updated");
  });

  test("Arabic has a form for one, two, three to ten and eleven and more", () => {
    expect(summarize(entries("delete"), ar)).toBe("تم حذف عنصر واحد");
    expect(summarize(entries("delete", "delete"), ar)).toBe("تم حذف عنصرين");
    expect(summarize(entries(...Array(3).fill("delete")), ar)).toBe("تم حذف 3 عناصر");
    expect(summarize(entries(...Array(10).fill("delete")), ar)).toBe("تم حذف 10 عناصر");
    expect(summarize(entries(...Array(11).fill("delete")), ar)).toBe("تم حذف 11 عنصرًا");
    expect(summarize(entries(...Array(100).fill("delete")), ar)).toBe("تم حذف 100 عنصرًا");
    expect(summarize(entries("archive"), ar)).toBe("تمت أرشفة عنصر واحد");
    expect(summarize(entries("archive", "delete", "delete"), ar)).toBe(
      "تمت أرشفة عنصر واحد وتم حذف عنصرين",
    );
  });

  test("a noun of your own replaces the counted phrase", () => {
    const noun = (n: number) => (n === 1 ? "a file" : `${n} files`);
    expect(summarize(entries("delete", "delete"), en, noun)).toBe("2 files deleted");
  });

  test("the time left is said with the right plural in both languages", () => {
    expect(en.undoToastWithin(1)).toBe("You have 1 second to undo.");
    expect(en.undoToastWithin(6)).toBe("You have 6 seconds to undo.");
    expect(ar.undoToastWithin(1)).toBe("لديك ثانية واحدة للتراجع.");
    expect(ar.undoToastWithin(2)).toBe("لديك ثانيتان للتراجع.");
    expect(ar.undoToastWithin(5)).toBe("لديك 5 ثوانٍ للتراجع.");
    expect(ar.undoToastWithin(15)).toBe("لديك 15 ثانية للتراجع.");
  });

  test("the shortcut and the restored line are said in both languages", () => {
    expect(en.undoToastShortcut("Ctrl+Z")).toBe("Press Ctrl+Z to undo.");
    expect(ar.undoToastShortcut("Ctrl+Z")).toContain("للتراجع");
    expect(en.undoToastRestored("3 items")).toBe("3 items restored");
    expect(ar.undoToastRestored("عنصرين")).toBe("تمت استعادة عنصرين");
  });
});

describe("the window", () => {
  test("a removal hides the row at once and commits only when the time is up", () => {
    const { controller, clock, log } = setup();
    controller.push(row("a"));
    expect(controller.getState().phase).toBe("counting");
    expect(controller.isPending("a")).toBe(true);
    expect(controller.isPending("b")).toBe(false);
    clock.advance(5999);
    expect(log).toEqual([]);
    clock.advance(1);
    expect(log).toEqual(["commit:a"]);
    expect(controller.getState().phase).toBe("idle");
  });

  test("the time left counts down and is exact", () => {
    const { controller, clock } = setup();
    controller.push(row("a"));
    expect(controller.remaining()).toBe(6000);
    clock.advance(2500);
    expect(controller.remaining()).toBe(3500);
  });

  test("the row stays hidden until the commit settles, and shows again if it fails", async () => {
    let fail!: (error: Error) => void;
    const { controller, clock } = setup({
      onCommit: () =>
        new Promise((_, reject) => {
          fail = reject;
        }),
    });
    controller.push(row("a"));
    clock.advance(6000);
    expect(controller.getState().phase).toBe("idle");
    expect(controller.isPending("a")).toBe(true);
    fail(new Error("offline"));
    await flush();
    expect(controller.isPending("a")).toBe(false);
    expect(controller.getState().phase).toBe("failed");
    expect(controller.getState().error).toBe("commit");
  });

  test("a commit that works frees the row for good", async () => {
    const { controller, clock } = setup({ onCommit: () => Promise.resolve() });
    controller.push(row("a"));
    clock.advance(6000);
    expect(controller.isPending("a")).toBe(true);
    await flush();
    expect(controller.isPending("a")).toBe(false);
    expect(controller.getState().phase).toBe("idle");
  });

  test("a second removal joins the batch and refills the window", () => {
    const { controller, clock, log } = setup();
    controller.push(row("a"));
    clock.advance(4000);
    controller.push(row("b"));
    expect(controller.getState().entries.map((e) => e.key)).toEqual(["a", "b"]);
    expect(controller.remaining()).toBe(6000);
    clock.advance(5999);
    expect(log).toEqual([]);
    clock.advance(1);
    expect(log).toEqual(["commit:a,b"]);
  });

  test("a row removed twice counts once", () => {
    const { controller } = setup();
    controller.push(row("a"));
    controller.push(row("a"));
    expect(controller.getState().entries).toHaveLength(1);
  });

  test("the generation goes up on every removal, so a ring can start again", () => {
    const { controller } = setup();
    controller.push(row("a"));
    const first = controller.getState().generation;
    controller.push(row("b"));
    expect(controller.getState().generation).toBeGreaterThan(first);
  });

  test("several rows at once are one removal", () => {
    const { controller, clock, log } = setup();
    controller.push([row("a"), row("b"), row("c")]);
    expect(controller.getState().entries).toHaveLength(3);
    clock.advance(6000);
    expect(log).toEqual(["commit:a,b,c"]);
  });

  test("the kind defaults to delete and a batch keeps each entry's own", () => {
    const { controller } = setup();
    controller.push(row("a"));
    controller.push(row("b", "archive"));
    expect(controller.getState().entries.map((e) => e.kind)).toEqual(["delete", "archive"]);
  });

  test("a duration of zero commits at once and shows no toast", () => {
    const { controller, log } = setup({ duration: 0 });
    controller.push(row("a"));
    expect(log).toEqual(["commit:a"]);
    expect(controller.getState().phase).toBe("idle");
  });

  test("a duration of Infinity waits for Undo or for the toast to be closed", () => {
    const { controller, clock, log } = setup({ duration: Infinity });
    controller.push(row("a"));
    expect(clock.timers()).toBe(0);
    clock.advance(10 * 60_000);
    expect(log).toEqual([]);
    controller.dismiss();
    expect(log).toEqual(["commit:a"]);
  });

  test("onRemove runs for what was just removed, and each entry's own handlers run too", async () => {
    const seen: string[] = [];
    const { controller, clock } = setup({
      onRemove: (entries) => void seen.push(`remove:${entries.length}`),
    });
    controller.push({
      ...row("a"),
      onCommit: () => void seen.push("own-commit"),
      onUndo: () => void seen.push("own-undo"),
    });
    controller.push({ ...row("b"), onUndo: () => void seen.push("b-undo") });
    expect(seen).toEqual(["remove:1", "remove:1"]);
    await controller.undo();
    expect(seen).toContain("own-undo");
    expect(seen).toContain("b-undo");
    expect(seen).not.toContain("own-commit");
    clock.advance(10_000);
  });
});

describe("holding the countdown", () => {
  test("a hold stops the clock and a release goes on with what was left", () => {
    const { controller, clock, log } = setup();
    controller.push(row("a"));
    clock.advance(2000);
    controller.pause("pointer");
    expect(controller.getState().paused).toBe(true);
    clock.advance(60_000);
    expect(log).toEqual([]);
    expect(controller.remaining()).toBe(4000);
    controller.resume("pointer");
    expect(controller.getState().paused).toBe(false);
    clock.advance(3999);
    expect(log).toEqual([]);
    clock.advance(1);
    expect(log).toEqual(["commit:a"]);
  });

  test("the countdown runs only when every reason has let go", () => {
    const { controller, clock, log } = setup();
    controller.push(row("a"));
    controller.pause("pointer");
    controller.pause("focus");
    controller.resume("pointer");
    clock.advance(60_000);
    expect(log).toEqual([]);
    controller.resume("focus");
    clock.advance(6000);
    expect(log).toEqual(["commit:a"]);
  });

  test("holding twice for one reason, or releasing one that is not held, changes nothing", () => {
    const { controller, clock } = setup();
    controller.push(row("a"));
    controller.pause("pointer");
    controller.pause("pointer");
    controller.resume("focus");
    expect(controller.getState().paused).toBe(true);
    controller.resume("pointer");
    expect(controller.getState().paused).toBe(false);
    clock.advance(6000);
  });

  test("a removal while the toast is held refills the window and keeps it held", () => {
    const { controller, clock, log } = setup();
    controller.push(row("a"));
    controller.pause("focus");
    clock.advance(1000);
    controller.push(row("b"));
    expect(controller.remaining()).toBe(6000);
    clock.advance(60_000);
    expect(log).toEqual([]);
    controller.resume("focus");
    clock.advance(6000);
    expect(log).toEqual(["commit:a,b"]);
  });

  test("the toast's own holds end with the batch, so the next one does not start held", () => {
    const { controller, clock, log } = setup();
    controller.push(row("a"));
    controller.pause("pointer");
    controller.dismiss();
    expect(log).toEqual(["commit:a"]);
    controller.push(row("b"));
    expect(controller.getState().paused).toBe(false);
    clock.advance(6000);
    expect(log).toEqual(["commit:a", "commit:b"]);
  });

  test("a hold of the page outlives a batch: a hidden page keeps the next countdown still", () => {
    const { controller, clock, log } = setup();
    controller.push(row("a"));
    controller.pause("page-hide");
    controller.dismiss();
    controller.push(row("b"));
    expect(controller.getState().paused).toBe(true);
    clock.advance(60_000);
    expect(log).toEqual(["commit:a"]);
    controller.resume("page-hide");
    clock.advance(6000);
    expect(log).toEqual(["commit:a", "commit:b"]);
  });
});

describe("Undo", () => {
  test("drops the batch without committing it and shows the rows again", async () => {
    const { controller, clock, log } = setup();
    controller.push([row("a"), row("b")]);
    const done = await controller.undo();
    expect(done).toBe(true);
    expect(log).toEqual(["undo:a,b"]);
    expect(controller.isPending("a")).toBe(false);
    expect(controller.getState().phase).toBe("undone");
    clock.advance(60_000);
    expect(log).toEqual(["undo:a,b"]);
  });

  test("the restored face goes after a moment", async () => {
    const { controller, clock } = setup();
    controller.push(row("a"));
    await controller.undo();
    clock.advance(RESTORED_MS - 1);
    expect(controller.getState().phase).toBe("undone");
    clock.advance(1);
    expect(controller.getState().phase).toBe("idle");
  });

  test("a removal while the restored face shows starts a new window at once", async () => {
    const { controller, clock, log } = setup();
    controller.push(row("a"));
    await controller.undo();
    controller.push(row("b"));
    expect(controller.getState().phase).toBe("counting");
    clock.advance(RESTORED_MS + 10);
    expect(controller.getState().phase).toBe("counting");
    clock.advance(6000);
    expect(log).toEqual(["undo:a", "commit:b"]);
  });

  test("an async handler shows the working face, and the rows stay hidden until it settles", async () => {
    let finish!: () => void;
    const { controller, clock } = setup({
      onUndo: () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    });
    controller.push(row("a"));
    const pending = controller.undo();
    expect(controller.getState().phase).toBe("undoing");
    expect(controller.isPending("a")).toBe(true);
    clock.advance(60_000);
    expect(controller.getState().phase).toBe("undoing");
    finish();
    expect(await pending).toBe(true);
    expect(controller.isPending("a")).toBe(false);
  });

  test("a second press while the undo runs does nothing", async () => {
    let calls = 0;
    const { controller } = setup({
      onUndo: () => {
        calls++;
        return new Promise(() => {});
      },
    });
    controller.push(row("a"));
    void controller.undo();
    expect(await controller.undo()).toBe(false);
    expect(calls).toBe(1);
  });

  test("a rejection keeps the rows removed, says so, and starts the window again", async () => {
    const errors: unknown[] = [];
    const { controller, clock, log } = setup({
      onUndo: () => Promise.reject(new Error("offline")),
      onUndoError: (error) => void errors.push(error),
    });
    controller.push(row("a"));
    clock.advance(4000);
    expect(await controller.undo()).toBe(false);
    expect(errors).toHaveLength(1);
    const state = controller.getState();
    expect(state.phase).toBe("counting");
    expect(state.error).toBe("undo");
    expect(controller.isPending("a")).toBe(true);
    expect(controller.remaining()).toBe(6000);
    clock.advance(6000);
    expect(log).toEqual(["commit:a"]);
  });

  test("a removal made while the undo runs waits for it, then gets a window of its own", async () => {
    let finish!: () => void;
    const { controller, log } = setup({
      onUndo: () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    });
    controller.push(row("a"));
    const pending = controller.undo();
    controller.push(row("b"));
    expect(controller.isPending("b")).toBe(true);
    finish();
    await pending;
    const state = controller.getState();
    expect(state.phase).toBe("counting");
    expect(state.entries.map((e) => e.key)).toEqual(["b"]);
    expect(controller.isPending("a")).toBe(false);
    expect(log).toEqual([]);
  });

  test("there is nothing to undo when nothing is waiting", async () => {
    const { controller } = setup();
    expect(await controller.undo()).toBe(false);
  });
});

describe("the policy for a new batch", () => {
  test("batch keeps one toast for everything that is waiting", () => {
    const { controller, log } = setup({ policy: "batch" });
    controller.push(row("a"));
    controller.push(row("b"));
    expect(log).toEqual([]);
    expect(controller.getState().entries).toHaveLength(2);
  });

  test("replace commits what was waiting at once and starts a batch of its own", () => {
    const { controller, clock, log } = setup({ policy: "replace" });
    controller.push(row("a"));
    clock.advance(1000);
    controller.push(row("b"));
    expect(log).toEqual(["commit:a"]);
    expect(controller.getState().entries.map((e) => e.key)).toEqual(["b"]);
    expect(controller.remaining()).toBe(6000);
    clock.advance(6000);
    expect(log).toEqual(["commit:a", "commit:b"]);
  });

  test("replace keeps the earlier rows hidden until their commit settles", async () => {
    let finish!: () => void;
    const { controller } = setup({
      policy: "replace",
      onCommit: () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    });
    controller.push(row("a"));
    controller.push(row("b"));
    expect(controller.pendingKeys().sort()).toEqual(["a", "b"]);
    finish();
    await flush();
    expect(controller.pendingKeys()).toEqual(["b"]);
  });
});

describe("what commits", () => {
  test("closing the toast keeps the removal at once", () => {
    const { controller, log } = setup();
    controller.push(row("a"));
    controller.dismiss();
    expect(log).toEqual(["commit:a"]);
    expect(controller.getState().phase).toBe("idle");
  });

  test("commit runs the handlers once, however many times it is asked", async () => {
    const { controller, log } = setup();
    controller.push(row("a"));
    await Promise.all([controller.commit(), controller.commit()]);
    await controller.commit();
    expect(log).toEqual(["commit:a"]);
  });

  test("the timer does not commit a batch that was already committed", () => {
    const { controller, clock, log } = setup();
    controller.push(row("a"));
    controller.dismiss();
    clock.advance(60_000);
    expect(log).toEqual(["commit:a"]);
    expect(clock.timers()).toBe(0);
  });

  test("leaving the page commits what waits, so it is not lost", () => {
    const { controller, log } = setup();
    const events = new Map<string, () => void>();
    const target = {
      addEventListener: (type: string, listener: () => void) => void events.set(type, listener),
      removeEventListener: (type: string) => void events.delete(type),
    };
    const detach = controller.attach(target);
    controller.push(row("a"));
    events.get("pagehide")!();
    expect(log).toEqual(["commit:a"]);
    detach();
    expect(events.size).toBe(0);
  });

  test("flushOnLeave: false leaves it alone", () => {
    const { controller, log } = setup({ flushOnLeave: false });
    const events = new Map<string, () => void>();
    controller.attach({
      addEventListener: (type, listener) => void events.set(type, listener),
      removeEventListener: () => {},
    });
    controller.push(row("a"));
    events.get("pagehide")!();
    expect(log).toEqual([]);
  });

  test("a hidden page and an inactive window hold the countdown, and a visible one lets it go", () => {
    const { controller, clock, log } = setup();
    const events = new Map<string, () => void>();
    const documentEvents = new Map<string, () => void>();
    const doc = {
      visibilityState: "visible",
      addEventListener: (type: string, listener: () => void) =>
        void documentEvents.set(type, listener),
      removeEventListener: () => {},
    };
    controller.attach({
      document: doc,
      addEventListener: (type, listener) => void events.set(type, listener),
      removeEventListener: () => {},
    });
    controller.push(row("a"));
    clock.advance(1000);
    doc.visibilityState = "hidden";
    documentEvents.get("visibilitychange")!();
    clock.advance(60_000);
    expect(log).toEqual([]);
    doc.visibilityState = "visible";
    documentEvents.get("visibilitychange")!();
    events.get("blur")!();
    clock.advance(60_000);
    expect(log).toEqual([]);
    events.get("focus")!();
    clock.advance(5000);
    expect(log).toEqual(["commit:a"]);
  });

  test("a failed commit comes back as a face with Try again, and a retry hides the rows again", async () => {
    let attempts = 0;
    const errors: unknown[] = [];
    const { controller, clock, log } = setup({
      onCommit: (entries) => {
        attempts++;
        log.push(`commit:${entries.map((e) => e.key).join(",")}`);
        if (attempts === 1) return Promise.reject(new Error("offline"));
      },
      onCommitError: (error) => void errors.push(error),
    });
    controller.push([row("a"), row("b")]);
    clock.advance(6000);
    await flush();
    expect(errors).toHaveLength(1);
    expect(controller.getState().phase).toBe("failed");
    expect(controller.getState().entries.map((e) => e.key)).toEqual(["a", "b"]);
    expect(controller.isPending("a")).toBe(false);
    controller.retry();
    expect(controller.getState().phase).toBe("counting");
    expect(controller.isPending("a")).toBe(true);
    clock.advance(6000);
    await flush();
    expect(attempts).toBe(2);
    expect(controller.getState().phase).toBe("idle");
  });

  test("a failed face is cleared by dismiss", async () => {
    const { controller, clock } = setup({ onCommit: () => Promise.reject(new Error("x")) });
    controller.push(row("a"));
    clock.advance(6000);
    await flush();
    controller.dismiss();
    expect(controller.getState().phase).toBe("idle");
  });
});

describe("what a list renders on", () => {
  test("the revision changes when a row is hidden or shown, and not on the countdown or a hold", async () => {
    const { controller, clock } = setup();
    const start = controller.getRevision();
    controller.push(row("a"));
    const hidden = controller.getRevision();
    expect(hidden).toBeGreaterThan(start);
    controller.pause("pointer");
    controller.resume("pointer");
    clock.advance(3000);
    expect(controller.getRevision()).toBe(hidden);
    await controller.undo();
    expect(controller.getRevision()).toBeGreaterThan(hidden);
  });

  test("a subscriber hears every change, and stops when it unsubscribes", () => {
    const { controller } = setup();
    let heard = 0;
    const stop = controller.subscribe(() => void heard++);
    controller.push(row("a"));
    expect(heard).toBeGreaterThan(0);
    const before = heard;
    stop();
    controller.push(row("b"));
    expect(heard).toBe(before);
  });

  test("the latest options run: configure replaces the handlers, and a window under way keeps its time", () => {
    const { controller, clock } = setup();
    const seen: string[] = [];
    controller.push(row("a"));
    controller.configure({ duration: 1000, onCommit: () => void seen.push("new"), env: clock.env });
    expect(controller.getState().duration).toBe(6000);
    clock.advance(6000);
    expect(seen).toEqual(["new"]);
    controller.push(row("b"));
    expect(controller.getState().duration).toBe(1000);
  });
});

describe("the parts on the server", () => {
  test("a toaster with nothing waiting renders its region and no toast", () => {
    const controller = createUndoToast();
    const html = server(<UndoToaster controller={controller} />);
    expect(html).toContain('data-slot="toast-region"');
    expect(html).not.toContain('data-slot="undo-toast"');
  });

  test("it sits at the bottom center unless it is given a place", () => {
    const controller = createUndoToast();
    expect(server(<UndoToaster controller={controller} />)).toContain('data-align="center"');
    expect(server(<UndoToaster controller={controller} position="top-end" />)).toContain(
      'data-side="top"',
    );
  });

  test("the shared controller is exported, and a hook makes one of your own", () => {
    expect(typeof undoToast.push).toBe("function");
    function Probe() {
      const controller = useUndoToast({ duration: 1000 });
      return <p data-pending={controller.pendingKeys().length}>x</p>;
    }
    expect(server(<Probe />)).toContain('data-pending="0"');
  });

  test("the toaster has a name in the page's language", () => {
    const controller = createUndoToast();
    // A landmark exists only while there is a toast, so the name is checked in the source.
    expect(source).toContain("messages.undoToastRegion");
    expect(en.undoToastRegion).toBe("Undo");
    expect(ar.undoToastRegion).toBe("التراجع");
    expect(
      server(
        <MessagesProvider lang="ar">
          <UndoToaster controller={controller} />
        </MessagesProvider>,
      ),
    ).toContain('data-slot="toast-region"');
  });
});

describe("the source", () => {
  test("holds the countdown for the pointer and for focus, and lets go when focus leaves the toast", () => {
    expect(source).toContain('controller.pause("pointer")');
    expect(source).toContain('controller.resume("pointer")');
    expect(source).toContain('controller.pause("focus")');
    expect(source).toContain("event.currentTarget.contains(event.relatedTarget");
  });

  test("the shortcut is mod+z, works only while the window is open, and leaves text fields alone", () => {
    expect(source).toContain('const FACE_KEY = "mod+z"');
    expect(source).toContain('state.phase === "counting" ? undoShortcut : null');
    expect(source).toContain("allowInInput: false");
    expect(source).toContain("aria-keyshortcuts");
  });

  test("the toast is announced politely and never takes focus", () => {
    expect(source).toContain('priority: "polite"');
    expect(source).not.toContain(".focus(");
    expect(source).not.toContain("autoFocus");
  });

  test("the toast draws the shortcut with Kbd, and hides it on a touch screen", () => {
    expect(source).toContain("@/components/okui/kbd");
    expect(source).toContain("pointer-coarse:hidden");
  });

  test("the ring turns the other way in right-to-left, and the bar drains toward the end", () => {
    expect(source).toContain("rtl:-scale-x-100");
    expect(source).toContain("end-0");
  });

  test("the countdown is written as a property, not as a render per frame", () => {
    expect(source).toContain('"--ok-undo-toast-remaining"');
    expect(source).toContain("requestAnimationFrame");
  });

  test("the nudge and the ring do not move under reduced motion", () => {
    expect(source).toContain("motion-reduce:transition-none");
    expect(source).toContain("motion-reduce:scale-100");
  });

  test("the library has no DOM in it and no timer of its own beyond the injected ones", () => {
    expect(lib).not.toContain("document.");
    expect(lib).toContain("flushOnLeave");
    expect(lib).toContain('"pagehide"');
  });
});

// Typecheck-only: the generic flows from the controller to the entries a handler receives.
void (() => {
  const controller = createUndoToast<Row>({
    onCommit: (entries) => entries.map((entry) => entry.item.id),
  });
  controller.push({ key: "a", item: { id: "a" } });
});
