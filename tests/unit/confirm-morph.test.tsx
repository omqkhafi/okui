// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import { ConfirmMorph } from "../../registry/okui/components/confirm-morph";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import {
  HOLD_DEFAULT_MS,
  nextFace,
  OPEN_GUARD_MS,
  PausableTimer,
  COUNTDOWN_DEFAULT_S,
  resolveCountdown,
  holdProgress,
  resolveHold,
  resolveTime,
  RESULT_DEFAULT_MS,
  RESULT_UNDO_DEFAULT_MS,
  TIMEOUT_DEFAULT_MS,
  tooSoon,
  type ConfirmEvent,
  type ConfirmFace,
} from "../../registry/okui/lib/confirm-morph";
import { ar, en } from "../../registry/okui/lib/messages";
import { luminance, type Oklch } from "./helpers/color";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/confirm-morph.tsx"), "utf8");
const morphSource = readFileSync(join(root, "registry/okui/lib/morph.ts"), "utf8");
const lib = readFileSync(join(root, "registry/okui/lib/confirm-morph.ts"), "utf8");
const theme = readFileSync(join(root, "registry/okui/styles/theme-neutral.css"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const part = (html: string, name: string) =>
  new RegExp(`<button[^>]*data-part="${name}"[^>]*>`).exec(html)?.[0];
const slot = (html: string, name: string) =>
  new RegExp(`<[a-z0-9]+[^>]*data-slot="${name}"[^>]*>`).exec(html)?.[0];

// A clock and a timer queue that move only when the test moves them.
function world(start = 1_000_000) {
  let time = start;
  let next = 0;
  const timers = new Map<number, { at: number; run: () => void }>();
  const env = {
    now: () => time,
    setTimer: (run: () => void, delay: number) => {
      const id = next++;
      timers.set(id, { at: time + delay, run });
      return id;
    },
    clearTimer: (id: unknown) => {
      timers.delete(id as number);
    },
  };
  return {
    env,
    pending: () => timers.size,
    // Moves the clock, running each timer at the moment it was set for.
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

describe("the faces", () => {
  const faces: ConfirmFace[] = ["idle", "confirming", "counting", "pending", "done", "error"];
  const events: ConfirmEvent[] = [
    "open",
    "begin",
    "cancel",
    "confirm",
    "resolve",
    "reject",
    "undo",
    "retry",
    "dismiss",
  ];

  test("a question opens, is answered, works, and shows its result", () => {
    expect(nextFace("idle", "open")).toBe("confirming");
    expect(nextFace("confirming", "confirm")).toBe("pending");
    expect(nextFace("pending", "resolve")).toBe("done");
    expect(nextFace("done", "dismiss")).toBe("idle");
  });

  test("a question is cancelled, and an error is retried or dismissed", () => {
    expect(nextFace("confirming", "cancel")).toBe("idle");
    expect(nextFace("pending", "reject")).toBe("error");
    expect(nextFace("error", "retry")).toBe("pending");
    expect(nextFace("error", "dismiss")).toBe("idle");
    expect(nextFace("error", "cancel")).toBe("idle");
    expect(nextFace("done", "undo")).toBe("pending");
  });

  test("a second Confirm while it works has nowhere to go, so the action cannot run twice", () => {
    expect(nextFace("pending", "confirm")).toBe("pending");
    expect(nextFace("done", "confirm")).toBe("done");
    expect(nextFace("idle", "confirm")).toBe("idle");
  });

  test("a countdown starts from the question, can be stopped, and ends in the work", () => {
    expect(nextFace("confirming", "begin")).toBe("counting");
    expect(nextFace("counting", "cancel")).toBe("idle");
    expect(nextFace("counting", "confirm")).toBe("pending");
    expect(nextFace("counting", "begin")).toBe("counting");
    expect(nextFace("idle", "begin")).toBe("idle");
    expect(nextFace("pending", "begin")).toBe("pending");
  });

  test("the countdown option is off, three seconds, or a whole number of seconds", () => {
    expect(resolveCountdown(undefined)).toBe(0);
    expect(resolveCountdown(false)).toBe(0);
    expect(resolveCountdown(true)).toBe(COUNTDOWN_DEFAULT_S);
    expect(resolveCountdown(5)).toBe(5);
    expect(resolveCountdown(2.9)).toBe(2);
    expect(resolveCountdown(0)).toBe(0);
    expect(resolveCountdown(-3)).toBe(0);
    expect(resolveCountdown(Number.NaN)).toBe(0);
  });

  test("Cancel cannot interrupt the work, and nothing but open leaves rest", () => {
    expect(nextFace("pending", "cancel")).toBe("pending");
    expect(nextFace("pending", "dismiss")).toBe("pending");
    for (const event of events) {
      if (event !== "open") expect(nextFace("idle", event)).toBe("idle");
    }
  });

  test("every pair gives a face, and an event that does not apply changes nothing", () => {
    for (const face of faces)
      for (const event of events) expect(faces).toContain(nextFace(face, event));
  });
});

describe("the options", () => {
  test("a time is milliseconds, and 0, false or nonsense is never", () => {
    expect(resolveTime(undefined, 6000)).toBe(6000);
    expect(resolveTime(1500, 6000)).toBe(1500);
    expect(resolveTime(0, 6000)).toBe(0);
    expect(resolveTime(false, 6000)).toBe(0);
    expect(resolveTime(-5, 6000)).toBe(0);
    expect(resolveTime(Number.NaN, 6000)).toBe(0);
  });

  test("a hold is off, a second, or the milliseconds given", () => {
    expect(resolveHold(undefined)).toBe(0);
    expect(resolveHold(false)).toBe(0);
    expect(resolveHold(true)).toBe(HOLD_DEFAULT_MS);
    expect(resolveHold(2500)).toBe(2500);
    expect(resolveHold(0)).toBe(0);
  });

  test("the defaults are a six second question and a result that stays longer with Undo", () => {
    expect(TIMEOUT_DEFAULT_MS).toBe(6000);
    expect(RESULT_UNDO_DEFAULT_MS).toBeGreaterThan(RESULT_DEFAULT_MS);
  });

  test("a hold's progress is the share of its time, from 0 to 1", () => {
    expect(holdProgress(0, 1000)).toBe(0);
    expect(holdProgress(250, 1000)).toBe(0.25);
    expect(holdProgress(5000, 1000)).toBe(1);
    expect(holdProgress(-5, 1000)).toBe(0);
    expect(holdProgress(10, 0)).toBe(1);
  });

  test("a press right after the question opens is too soon, and one a little later is not", () => {
    expect(tooSoon(1000, 1000)).toBe(true);
    expect(tooSoon(1000, 1000 + OPEN_GUARD_MS - 1)).toBe(true);
    expect(tooSoon(1000, 1000 + OPEN_GUARD_MS)).toBe(false);
  });
});

describe("the timeout, on a clock that moves by hand", () => {
  test("runs out once, at its length", () => {
    const w = world();
    const timer = new PausableTimer(w.env);
    let ended = 0;
    timer.start(6000, () => ended++);
    w.advance(5999);
    expect(ended).toBe(0);
    w.advance(1);
    expect(ended).toBe(1);
    w.advance(60_000);
    expect(ended).toBe(1);
    expect(timer.running).toBe(false);
    expect(w.pending()).toBe(0);
  });

  test("a start with no time does not run, and a stop never runs the end", () => {
    const w = world();
    const timer = new PausableTimer(w.env);
    let ended = 0;
    timer.start(0, () => ended++);
    expect(timer.running).toBe(false);
    timer.start(1000, () => ended++);
    timer.stop();
    w.advance(5000);
    expect(ended).toBe(0);
    expect(w.pending()).toBe(0);
  });

  test("a hold keeps what is left and a release goes on with it", () => {
    const w = world();
    const timer = new PausableTimer(w.env);
    let ended = 0;
    timer.start(6000, () => ended++);
    w.advance(2000);
    timer.hold("hover");
    expect(timer.remaining).toBe(4000);
    w.advance(60_000);
    expect(ended).toBe(0);
    expect(timer.remaining).toBe(4000);
    timer.release("hover");
    w.advance(3999);
    expect(ended).toBe(0);
    w.advance(1);
    expect(ended).toBe(1);
  });

  test("it counts again only when every reason is gone", () => {
    const w = world();
    const timer = new PausableTimer(w.env);
    let ended = 0;
    timer.start(1000, () => ended++);
    timer.hold("hover");
    timer.hold("focus");
    timer.hold("hover");
    timer.release("hover");
    w.advance(5000);
    expect(ended).toBe(0);
    expect(timer.paused).toBe(true);
    timer.release("focus");
    expect(timer.paused).toBe(false);
    w.advance(1000);
    expect(ended).toBe(1);
  });

  test("a reason held before it starts keeps it from counting at all", () => {
    const w = world();
    const timer = new PausableTimer(w.env);
    let ended = 0;
    timer.hold("hidden");
    timer.start(1000, () => ended++);
    w.advance(10_000);
    expect(ended).toBe(0);
    expect(w.pending()).toBe(0);
    timer.release("hidden");
    w.advance(999);
    expect(ended).toBe(0);
    w.advance(1);
    expect(ended).toBe(1);
  });

  test("a start replaces the last one, with the full length again", () => {
    const w = world();
    const timer = new PausableTimer(w.env);
    const ends: string[] = [];
    timer.start(1000, () => ends.push("first"));
    w.advance(900);
    timer.start(1000, () => ends.push("second"));
    w.advance(900);
    expect(ends).toEqual([]);
    w.advance(100);
    expect(ends).toEqual(["second"]);
  });

  test("it tells a listener when it is held and let go, for a bar that waits with it", () => {
    const w = world();
    const timer = new PausableTimer(w.env);
    const seen: boolean[] = [];
    const off = timer.listen((paused) => seen.push(paused));
    timer.start(1000, () => {});
    timer.hold("hover");
    timer.hold("focus");
    timer.release("hover");
    timer.release("focus");
    off();
    timer.hold("hover");
    expect(seen).toEqual([false, true, false]);
  });

  test("it reads the clock, so a timer that fires late still ends on time", () => {
    const w = world();
    const timer = new PausableTimer(w.env);
    timer.start(1000, () => {});
    w.advance(400);
    timer.hold("hover");
    w.advance(10_000);
    timer.release("hover");
    expect(timer.remaining).toBe(600);
  });
});

describe("ConfirmMorph on the server", () => {
  test("at rest it is one button inside a root with its slot, face, tone and size", () => {
    const html = server(<ConfirmMorph label="Delete project" onConfirm={() => {}} />);
    const rootTag = slot(html, "confirm-morph")!;
    expect(rootTag).toContain('data-face="idle"');
    expect(rootTag).toContain('data-tone="default"');
    expect(rootTag).toContain('data-size="default"');
    expect(rootTag).toContain('data-variant="default"');
    expect(html).toContain('data-part="trigger"');
    expect(html).toContain("Delete project");
    expect(html).not.toContain('data-slot="confirm-morph-question"');
    expect(html.match(/<button/g)).toHaveLength(1);
  });

  test("the first button never carries the agent mark, even for a destructive one", () => {
    const html = server(<ConfirmMorph variant="destructive" label="Delete" />);
    expect(part(html, "trigger")).not.toContain("data-agent-confirm");
    expect(slot(html, "confirm-morph")).toContain('data-tone="destructive"');
  });

  test("an open question is a group named by its prompt, with Cancel and Confirm", () => {
    const html = server(
      <ConfirmMorph open label="Delete" prompt="Delete Northwind?" confirmLabel="Remove" />,
    );
    const group = slot(html, "confirm-morph-question")!;
    expect(group).toContain('role="group"');
    const labelled = /aria-labelledby="([^"]+)"/.exec(group)![1]!;
    expect(html).toContain(`id="${labelled}"`);
    expect(html).toContain("Delete Northwind?");
    expect(part(html, "cancel")).toBeDefined();
    const confirm = part(html, "confirm")!;
    expect(confirm).toBeDefined();
    expect(html).toContain("Remove");
    expect(slot(html, "confirm-morph")).toContain('data-face="confirming"');
    expect(part(html, "trigger")).toBeUndefined();
  });

  test("the panel of the question follows the field look: outline, soft or bare, or the page's", () => {
    const panel = (el: React.ReactElement) => slot(server(el), "confirm-morph-surface")!;
    const outline = panel(<ConfirmMorph open label="Delete" />);
    expect(outline).toContain("inset_0_0_0_1px");
    const soft = panel(<ConfirmMorph open label="Delete" surface="soft" />);
    expect(soft).toContain("bg-foreground/8");
    expect(soft).not.toContain("inset_0_0_0_1px");
    expect(panel(<ConfirmMorph open label="Delete" surface="bare" />)).toContain("bg-transparent");
    const inherited = panel(
      <FieldLookProvider variant="soft">
        <ConfirmMorph open label="Delete" />
      </FieldLookProvider>,
    );
    expect(inherited).toBe(soft);
  });

  test("a destructive answer marks Confirm for agents, a neutral one does not, and it can be changed", () => {
    const destructive = server(<ConfirmMorph open variant="destructive" label="Delete" />);
    expect(part(destructive, "confirm")).toContain(`data-agent-confirm="${en.confirmByPerson}"`);
    const neutral = server(<ConfirmMorph open label="Publish" />);
    expect(part(neutral, "confirm")).not.toContain("data-agent-confirm");
    const tone = server(<ConfirmMorph open variant="outline" tone="destructive" label="Remove" />);
    expect(part(tone, "confirm")).toContain("data-agent-confirm");
    const sentence = server(
      <ConfirmMorph open variant="destructive" label="Delete" agentConfirm="Deletes the project" />,
    );
    expect(part(sentence, "confirm")).toContain('data-agent-confirm="Deletes the project"');
    const off = server(
      <ConfirmMorph open variant="destructive" label="Delete" agentConfirm={false} />,
    );
    expect(part(off, "confirm")).not.toContain("data-agent-confirm");
  });

  test("the words come from the messages table in English and in Arabic", () => {
    const english = server(<ConfirmMorph open label="Delete" />);
    expect(english).toContain(en.confirmMorphPrompt);
    expect(english).toContain(en.confirmMorphConfirm);
    expect(english).toContain(en.confirmMorphCancel);
    const arabic = server(
      <MessagesProvider lang="ar">
        <ConfirmMorph open label="حذف" />
      </MessagesProvider>,
    );
    expect(arabic).toContain(ar.confirmMorphPrompt);
    expect(arabic).toContain(ar.confirmMorphConfirm);
    expect(arabic).toContain(ar.confirmMorphCancel);
    expect(arabic).not.toContain(en.confirmMorphConfirm);
  });

  test("props replace the words", () => {
    const html = server(
      <ConfirmMorph open label="x" prompt="Sure?" confirmLabel="Yes" cancelLabel="No" />,
    );
    expect(html).toContain("Sure?");
    expect(html).toContain(">Yes<");
    expect(html).toContain(">No<");
  });

  test("a live region is always there, polite, and says the question and how to answer it", () => {
    const rest = server(<ConfirmMorph label="Delete" />);
    const region = slot(rest, "confirm-morph-status")!;
    expect(region).toContain('aria-live="polite"');
    expect(region).toContain('role="status"');
    const asking = server(
      <ConfirmMorph open label="Delete" prompt="Delete Northwind?" confirmLabel="Delete" />,
    );
    expect(asking).toContain(
      en.confirmMorphAsk.replace("{prompt}", "Delete Northwind?").replace("{confirm}", "Delete"),
    );
    expect(asking).not.toContain("{prompt}");
    const held = server(<ConfirmMorph open holdToConfirm label="Delete" prompt="Sure?" />);
    expect(held).toContain(
      en.confirmMorphAskHold
        .replace("{prompt}", "Sure?")
        .replace("{confirm}", en.confirmMorphConfirm),
    );
    const own = server(<ConfirmMorph open label="Delete" announcement="Press again to delete X" />);
    expect(own).toContain("Press again to delete X");
  });

  test("a hold adds the fill and describes Confirm as one to hold", () => {
    const html = server(<ConfirmMorph open holdToConfirm label="Delete" variant="destructive" />);
    expect(html).toContain('data-slot="confirm-morph-fill"');
    const hint = /aria-describedby="([^"]+)"/.exec(part(html, "confirm")!)![1]!;
    expect(html).toContain(`id="${hint}"`);
    expect(html).toContain(en.confirmMorphHold);
    const plain = server(<ConfirmMorph open label="Delete" />);
    expect(plain).not.toContain("confirm-morph-fill");
    expect(part(plain, "confirm")).not.toContain("aria-describedby");
  });

  test("the timeout bar shows only when asked and only with a timeout", () => {
    expect(server(<ConfirmMorph open timeoutProgress label="x" />)).toContain(
      'data-slot="confirm-morph-progress"',
    );
    expect(server(<ConfirmMorph open label="x" />)).not.toContain("confirm-morph-progress");
    expect(server(<ConfirmMorph open timeoutProgress timeout={false} label="x" />)).not.toContain(
      "confirm-morph-progress",
    );
  });

  test("reserve adds a hidden, inert copy of the question to measure, and nothing else", () => {
    const html = server(<ConfirmMorph reserve label="Delete" />);
    expect(html).toContain("invisible");
    expect(html).toMatch(/aria-hidden="true"[^>]*inert/);
    // Its buttons cannot be reached.
    expect(html).toContain('tabindex="-1"');
    expect(server(<ConfirmMorph label="Delete" />)).not.toContain("invisible");
    expect(server(<ConfirmMorph reserve fullWidth label="Delete" />)).not.toContain("invisible");
  });

  test("fullWidth is a block that fills, and the default is inline", () => {
    expect(slot(server(<ConfirmMorph fullWidth label="x" />), "confirm-morph")).toContain("w-full");
    expect(slot(server(<ConfirmMorph label="x" />), "confirm-morph")).toContain("inline-flex");
  });

  test("every size sets the height of the surface and the size of its buttons", () => {
    const heights = {
      xs: "h-(--ok-control-xs)",
      sm: "h-(--ok-control-sm)",
      default: "h-(--ok-control-md)",
      lg: "h-(--ok-control-lg)",
      xl: "h-(--ok-control-xl)",
      "2xl": "h-(--ok-control-2xl)",
    } as const;
    for (const [size, height] of Object.entries(heights)) {
      const html = server(<ConfirmMorph open size={size as keyof typeof heights} label="x" />);
      expect(slot(html, "confirm-morph-surface")).toContain(height);
      expect(slot(html, "confirm-morph")).toContain(`data-size="${size}"`);
    }
  });

  test("a state given from outside shows that face whatever the control does", () => {
    const html = server(<ConfirmMorph state="counting" countdown={4} label="x" />);
    expect(slot(html, "confirm-morph")).toContain('data-face="counting"');
    expect(html).toContain('data-slot="confirm-morph-countdown"');
    expect(html).toContain("Starting in");
    expect(html).toContain("confirm-morph-seconds");
    expect(slot(server(<ConfirmMorph state="done" label="x" />), "confirm-morph")).toContain(
      'data-face="done"',
    );
  });

  test("the countdown face is a ring, the seconds and Cancel, with no Confirm to press", () => {
    const html = server(<ConfirmMorph state="counting" countdown={3} label="x" />);
    expect(part(html, "cancel")).toBeDefined();
    expect(part(html, "confirm")).toBeUndefined();
    expect(html).toContain("<circle");
    expect(html).not.toContain("confirm-morph-progress");
  });

  test("a result is a disc with a tick, and an error offers Retry alone", () => {
    const done = server(<ConfirmMorph state="done" label="x" />);
    expect(done).toContain("<circle");
    expect(done).toContain("M5.6 9.3 7.8 11.4 12.4 6.7");
    const failed = server(<ConfirmMorph state="error" label="x" />);
    expect(part(failed, "retry")).toBeDefined();
    expect(part(failed, "cancel")).toBeUndefined();
  });

  test("cancelling and undoing are said in both languages", () => {
    expect(en.confirmMorphCancelled).toBe("Cancelled");
    expect(en.confirmMorphUndone).toBe("Undone");
    expect(ar.confirmMorphCancelled).toMatch(/[\u0600-\u06FF]/);
    expect(ar.confirmMorphUndone).toMatch(/[\u0600-\u06FF]/);
  });

  test("a countdown speaks its words and the seconds, and numerals follow the option", () => {
    expect(en.confirmMorphCounting).toContain("{label}");
    expect(en.confirmMorphCounting).toContain("{n}");
    expect(ar.confirmMorphCounting).toContain("{label}");
    expect(ar.confirmMorphCounting).toContain("{n}");
    expect(ar.confirmMorphCountdown).toMatch(/[\u0600-\u06FF]/);
    const html = server(
      <MessagesProvider lang="ar">
        <ConfirmMorph state="counting" countdown={3} label="x" />
      </MessagesProvider>,
    );
    expect(html).toContain("يبدأ خلال");
    expect(html).toContain(">3</span>");
    const indic = server(
      <MessagesProvider lang="ar">
        <ConfirmMorph state="counting" countdown={3} numerals="arabic" label="x" />
      </MessagesProvider>,
    );
    expect(indic).toContain(">٣</span>");
    expect(indic).toContain("٣. اضغط");
  });

  test("a disabled control disables its button, and a question is not shown for it", () => {
    const html = server(<ConfirmMorph disabled open label="Delete" />);
    expect(html).toContain("disabled");
    expect(html).not.toContain('data-slot="confirm-morph-question"');
  });

  test("a result face is the one for its phase, with Undo only when there is an undo", () => {
    const withUndo = server(<ConfirmMorph open label="x" onUndo={() => {}} />);
    expect(withUndo).not.toContain("confirm-morph-undo");
    expect(source).toContain('data-part="undo"');
    expect(source).toContain('data-part="retry"');
  });

  test("props of a div pass through, and the root can be reached by an id", () => {
    const html = server(
      <ConfirmMorph id="danger" data-test="x" aria-label="Danger zone" label="x" />,
    );
    const tag = slot(html, "confirm-morph")!;
    expect(tag).toContain('id="danger"');
    expect(tag).toContain('data-test="x"');
    expect(tag).toContain('aria-label="Danger zone"');
  });
});

describe("the messages", () => {
  const KEYS = [
    "confirmMorphPrompt",
    "confirmMorphConfirm",
    "confirmMorphCancel",
    "confirmMorphPending",
    "confirmMorphDone",
    "confirmMorphError",
    "confirmMorphRetry",
    "confirmMorphUndo",
    "confirmMorphUndoing",
    "confirmMorphAsk",
    "confirmMorphAskHold",
    "confirmMorphHold",
    "confirmMorphHoldShort",
    "confirmMorphUndoAvailable",
  ] as const;

  test("each is written in English and in Arabic, and Arabic has Arabic letters", () => {
    for (const key of KEYS) {
      expect(en[key].length).toBeGreaterThan(0);
      expect(ar[key]).toMatch(/[؀-ۿ]/);
    }
  });

  test("the two sentences with a place for the prompt and the button have both in each language", () => {
    for (const messages of [en, ar]) {
      for (const key of ["confirmMorphAsk", "confirmMorphAskHold"] as const) {
        expect(messages[key]).toContain("{prompt}");
        expect(messages[key]).toContain("{confirm}");
      }
    }
  });
});

describe("the source", () => {
  test("both files carry the license line and no physical direction", () => {
    for (const [name, text] of [
      ["confirm-morph.tsx", source],
      ["confirm-morph.ts", lib],
    ] as const) {
      expect(text.startsWith("// SPDX-License-Identifier: Apache-2.0\n")).toBe(true);
      expect(findPhysical(text, name)).toEqual([]);
      expect(text).not.toContain("components/ui/");
    }
  });

  test("the corners come from the theme's tokens or from the button, never a fixed size", () => {
    const radii = [
      ...source.matchAll(/\brounded(?:-[a-z0-9]+)*(?:-\([^)\s"]+\)|-\[[^\]\s"]+\]|-[a-z0-9]+)?/g),
    ].map((match) => match[0]);
    for (const radius of radii)
      expect(radius).toMatch(
        /^rounded-(\(--ok-radius-[a-z-]+\)|\[inherit\]|\[var\(--ok-radius-self,var\(--ok-radius-control\)\)\]|\[max\(0px,calc\(var\(--ok-radius-self,var\(--ok-radius-control\)\)-0\.125rem\)\)\])$/,
      );
  });

  test("classes are written whole, never built from a template", () => {
    expect(source).not.toMatch(/className=\{`/);
    expect(source).not.toMatch(/cn\([^)]*`[^`]*\$\{/);
  });

  test("the question is built on Button, not a clickable div, and imports nothing from Radix", () => {
    expect(source).toContain('from "@/components/okui/button"');
    expect(source).not.toMatch(/@radix-ui|@base-ui/);
    expect(source).not.toMatch(/<div[^>]*onClick/);
  });

  test("it honors reduced motion, and the width is the only thing that moves", () => {
    expect(source).toContain("useReducedMotion");
    expect(source).toContain('reducedMotion="user"');
    // The pill grows and shrinks on the springs of the morph, through the shared hook.
    expect(source).toContain("useMorph");
    expect(source).toContain("morphTransition");
    expect(morphSource).toContain("SPRING_MORPH_GROW");
    expect(morphSource).toContain("SPRING_MORPH_SHRINK");
  });

  test("the width spring is critically damped, so the pill never overshoots", () => {
    expect(morphSource).toContain("damping: 2 * root");
    expect(morphSource).not.toMatch(
      /SPRING_MORPH_GROW = \{ type: "spring", stiffness: \d+, damping: \d+, mass: 0\./,
    );
  });

  test("Enter answers from the root, a hold keeps its pointer, and the parts arrive together", () => {
    expect(source).toContain('event.key === "Enter"');
    expect(source).toContain("setPointerCapture");
    expect(source).toContain("onLostPointerCapture");
    expect(source).not.toMatch(/delay: [^,}]*index/);
  });

  test("the exiting face cannot be reached", () => {
    expect(source).toContain("useIsPresent");
    expect(source).toContain("inert={!present}");
  });

  test("the keys it handles are Escape, Enter and Space, and a repeat never answers", () => {
    expect(source).toContain('"Escape"');
    expect(source).toContain("event.repeat");
    expect(source).toContain("tooSoon");
  });
});

// The text of every face on the surface it sits on, from the generated theme, in light and dark. A
// surface that is a mix of a token and the page is computed in the space the browser mixes in (OKLab).
function tokens(block: string) {
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(oklch\([^)]+\));/g)].map((match) => [match[1]!, match[2]!]),
  );
}
const light = tokens(/:root\s*\{([^}]*)\}/.exec(theme)![1]!);
const dark = tokens(/\.dark\s*\{([^}]*)\}/.exec(theme)![1]!);

function parse(value: string): Oklch {
  const match = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/.exec(value)!;
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) };
}
const toLab = ({ l, c, h }: Oklch) => ({
  l,
  a: c * Math.cos((h * Math.PI) / 180),
  b: c * Math.sin((h * Math.PI) / 180),
});
function mix(top: string, share: number, bottom: string): Oklch {
  const x = toLab(parse(top));
  const y = toLab(parse(bottom));
  const a = x.a * share + y.a * (1 - share);
  const b = x.b * share + y.b * (1 - share);
  return {
    l: x.l * share + y.l * (1 - share),
    c: Math.hypot(a, b),
    h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
  };
}
const ratio = (a: Oklch, b: Oklch) => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

describe("ConfirmMorph contrast, in light and dark", () => {
  test("the fill of a hold is the solid form of the button, with the text color that suits it", () => {
    expect(source).toContain('default: "bg-primary text-primary-foreground"');
    expect(source).toContain('destructive: "bg-destructive text-background"');
  });

  for (const [name, t] of [
    ["light", light],
    ["dark", dark],
  ] as const) {
    const page = parse(t["background"]!);

    test(`${name}: the prompt, the result and the error are 4.5:1 on the page`, () => {
      expect(ratio(parse(t["foreground"]!), page)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(t["muted-foreground"]!), page)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(t["destructive"]!), page)).toBeGreaterThanOrEqual(4.5);
    });

    test(`${name}: the text of a destructive Confirm is 4.5:1 at rest and over the fill of a hold`, () => {
      const rest = mix(t["destructive"]!, 0.1, t["background"]!);
      expect(ratio(parse(t["destructive"]!), rest)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(t["background"]!), parse(t["destructive"]!))).toBeGreaterThanOrEqual(4.5);
    });

    test(`${name}: the text of a neutral Confirm is 4.5:1 at rest and over the fill of a hold`, () => {
      expect(ratio(parse(t["primary-foreground"]!), parse(t["primary"]!))).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(
        ratio(parse(t["secondary-foreground"]!), parse(t["secondary"]!)),
      ).toBeGreaterThanOrEqual(4.5);
    });

    test(`${name}: the ring is 3:1 on the page`, () => {
      expect(ratio(parse(t["ring"]!), page)).toBeGreaterThanOrEqual(3);
    });
  }
});
