// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { Countdown } from "../../registry/okui/components/countdown";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import {
  CountdownEngine,
  formatClock,
  normalizeUnits,
  serverClock,
  splitSeconds,
  toDuration,
  toEpoch,
  trimLeadingZeros,
  type CountdownConfig,
} from "../../registry/okui/lib/countdown";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/countdown.tsx", "utf8");

// A clock and a timer queue that move only when the test moves them.
function world(start = 1_000_000) {
  let time = start;
  let hidden = false;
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
    hidden: () => hidden,
  };
  return {
    env,
    get time() {
      return time;
    },
    pending: () => timers.size,
    hide: (value: boolean) => {
      hidden = value;
    },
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
    // The clock moves with no timer running, as when a tab sleeps.
    jump(ms: number) {
      time += ms;
    },
  };
}

function engineOf(config: CountdownConfig, w = world(), autoStart = true) {
  const engine = new CountdownEngine(config, w.env);
  engine.begin(autoStart);
  return { engine, w };
}

describe("toEpoch", () => {
  test("numbers and dates are themselves", () => {
    expect(toEpoch(1234)).toBe(1234);
    expect(toEpoch(new Date(5000))).toBe(5000);
  });

  test("text with an offset is exact", () => {
    expect(toEpoch("2026-10-06T10:00:00Z")).toBe(Date.UTC(2026, 9, 6, 10));
    expect(toEpoch("2026-10-06T10:00:00+03:00")).toBe(Date.UTC(2026, 9, 6, 7));
  });

  test("text with no offset is a wall time in the zone it is given", () => {
    expect(toEpoch("2026-10-06T10:00:00", "Asia/Riyadh")).toBe(Date.UTC(2026, 9, 6, 7));
    expect(toEpoch("2026-10-06 10:00", "UTC")).toBe(Date.UTC(2026, 9, 6, 10));
    expect(toEpoch("2026-10-06", "Asia/Riyadh")).toBe(Date.UTC(2026, 9, 5, 21));
  });

  test("daylight saving is resolved for the date of the target", () => {
    // New York is UTC-5 in winter and UTC-4 in summer.
    expect(toEpoch("2026-01-15T12:00:00", "America/New_York")).toBe(Date.UTC(2026, 0, 15, 17));
    expect(toEpoch("2026-07-15T12:00:00", "America/New_York")).toBe(Date.UTC(2026, 6, 15, 16));
  });

  test("text with no offset and no zone is the device's own wall time", () => {
    expect(toEpoch("2026-10-06T10:00:00")).toBe(new Date(2026, 9, 6, 10).getTime());
  });

  test("text that cannot be read, and an unknown zone, are NaN", () => {
    expect(toEpoch("soon")).toBeNaN();
    expect(toEpoch("2026-10-06T10:00:00", "Not/AZone")).toBeNaN();
  });
});

describe("splitting a time", () => {
  test("splits into days, hours, minutes and seconds", () => {
    expect(splitSeconds(93_784)).toEqual([
      { unit: "days", value: 1 },
      { unit: "hours", value: 2 },
      { unit: "minutes", value: 3 },
      { unit: "seconds", value: 4 },
    ]);
  });

  test("the largest unit takes the time above it, so hours pass 24 with no days", () => {
    expect(splitSeconds(93_784, ["hours", "minutes"])).toEqual([
      { unit: "hours", value: 26 },
      { unit: "minutes", value: 3 },
    ]);
    expect(splitSeconds(125, ["seconds"])).toEqual([{ unit: "seconds", value: 125 }]);
  });

  test("units are ordered, deduplicated, and all four when none are given", () => {
    expect(normalizeUnits(["seconds", "days", "days"])).toEqual(["days", "seconds"]);
    expect(normalizeUnits([])).toEqual(["days", "hours", "minutes", "seconds"]);
    expect(normalizeUnits()).toEqual(["days", "hours", "minutes", "seconds"]);
  });

  test("leading zero units can be dropped, and the smallest stays", () => {
    expect(trimLeadingZeros(splitSeconds(3_784))).toEqual([
      { unit: "hours", value: 1 },
      { unit: "minutes", value: 3 },
      { unit: "seconds", value: 4 },
    ]);
    expect(trimLeadingZeros(splitSeconds(0))).toEqual([{ unit: "seconds", value: 0 }]);
  });

  test("a clock line pads every part", () => {
    expect(formatClock(splitSeconds(7_384, ["hours", "minutes", "seconds"]))).toBe("02:03:04");
    expect(formatClock(splitSeconds(5, ["minutes", "seconds"]), ".")).toBe("00.05");
  });

  test("a duration is written the way a time element wants it", () => {
    expect(toDuration(0)).toBe("PT0S");
    expect(toDuration(7_384)).toBe("PT2H3M4S");
    expect(toDuration(60)).toBe("PT1M");
    expect(toDuration(90_000)).toBe("P1DT1H");
    expect(toDuration(86_400)).toBe("P1D");
  });
});

describe("the clock of a countdown", () => {
  test("counts a duration down by the clock, one change a second", () => {
    const { engine, w } = engineOf({ duration: 10 });
    expect(engine.getSnapshot()).toMatchObject({ ready: true, status: "running", seconds: 10 });
    w.advance(1_000);
    expect(engine.getSnapshot().seconds).toBe(9);
    w.advance(3_500);
    expect(engine.getSnapshot().seconds).toBe(6);
    w.advance(5_499);
    expect(engine.getSnapshot().seconds).toBe(1);
  });

  test("zero is shown only when the time has come, and onComplete fires once", () => {
    let completed = 0;
    const ticks: number[] = [];
    const { engine, w } = engineOf({
      duration: 3,
      onComplete: () => completed++,
      onTick: (seconds) => ticks.push(seconds),
    });
    w.advance(2_999);
    expect(engine.getSnapshot()).toMatchObject({ seconds: 1, status: "running", complete: false });
    expect(completed).toBe(0);
    w.advance(1);
    expect(engine.getSnapshot()).toMatchObject({ seconds: 0, status: "complete", complete: true });
    expect(completed).toBe(1);
    w.advance(10_000);
    expect(completed).toBe(1);
    expect(ticks).toEqual([3, 2, 1, 0]);
  });

  test("with no overtime it stops at zero and sets no more timers", () => {
    const { engine, w } = engineOf({ duration: 1 });
    w.advance(5_000);
    expect(engine.getSnapshot()).toMatchObject({ seconds: 0, late: false });
    expect(w.pending()).toBe(0);
  });

  test("overtime counts the time since, as negative seconds, and says it is late", () => {
    let completed = 0;
    const { engine, w } = engineOf({ duration: 2, overtime: true, onComplete: () => completed++ });
    w.advance(2_000);
    expect(engine.getSnapshot()).toMatchObject({ seconds: 0, complete: true, late: true });
    w.advance(1_000);
    expect(engine.getSnapshot().seconds).toBe(-1);
    w.advance(61_000);
    expect(engine.getSnapshot().seconds).toBe(-62);
    expect(completed).toBe(1);
  });

  test("counts to a moment, from the difference with the clock", () => {
    const w = world(10_000);
    const { engine } = engineOf({ to: 10_000 + 90_000 }, w);
    expect(engine.getSnapshot().seconds).toBe(90);
    w.advance(30_000);
    expect(engine.getSnapshot().seconds).toBe(60);
    expect(engine.remaining()).toBe(60_000);
  });

  test("a moment already past is complete from the start and does not call onComplete", () => {
    let completed = 0;
    const w = world(10_000);
    const { engine } = engineOf({ to: 5_000, onComplete: () => completed++ }, w);
    expect(engine.getSnapshot()).toMatchObject({ seconds: 0, status: "complete", complete: true });
    expect(completed).toBe(0);
  });

  test("a tab that slept shows the right time as soon as it reads the clock", () => {
    const { engine, w } = engineOf({ duration: 600 });
    // The timers did not run: the clock moved on its own.
    w.jump(250_000);
    expect(engine.getSnapshot().seconds).toBe(600);
    engine.sync();
    expect(engine.getSnapshot().seconds).toBe(350);
    expect(engine.remaining()).toBe(350_000);
  });

  test("a late timer does not make it drift", () => {
    const { engine, w } = engineOf({ duration: 100 });
    // Timers run 700 ms late each time. The reading is still taken from the clock.
    for (let step = 0; step < 5; step++) w.advance(1_700);
    expect(engine.getSnapshot().seconds).toBe(Math.ceil((100_000 - 8_500) / 1000));
  });

  test("a hidden tab sleeps until the end and still completes on time", () => {
    let completed = 0;
    const w = world();
    w.hide(true);
    const { engine } = engineOf({ duration: 120, onComplete: () => completed++ }, w);
    expect(w.pending()).toBe(1);
    w.advance(119_000);
    expect(completed).toBe(0);
    w.advance(1_100);
    expect(completed).toBe(1);
    expect(engine.getSnapshot().status).toBe("complete");
  });

  test("pause freezes the time and resume continues from it", () => {
    const { engine, w } = engineOf({ duration: 60 });
    w.advance(10_000);
    engine.pause();
    expect(engine.getSnapshot()).toMatchObject({ status: "paused", seconds: 50 });
    expect(w.pending()).toBe(0);
    w.advance(30_000);
    expect(engine.getSnapshot().seconds).toBe(50);
    engine.resume();
    expect(engine.getSnapshot().status).toBe("running");
    w.advance(5_000);
    expect(engine.getSnapshot().seconds).toBe(45);
    w.advance(45_000);
    expect(engine.getSnapshot().status).toBe("complete");
  });

  test("start continues a paused count, and pausing twice changes nothing", () => {
    const { engine, w } = engineOf({ duration: 60 });
    w.advance(5_000);
    engine.pause();
    engine.pause();
    w.advance(5_000);
    engine.start();
    expect(engine.getSnapshot()).toMatchObject({ status: "running", seconds: 55 });
  });

  test("a count to a moment ends later by as long as it was paused", () => {
    const w = world(0);
    const { engine } = engineOf({ to: 60_000 }, w);
    w.advance(20_000);
    engine.pause();
    w.advance(100_000);
    engine.resume();
    expect(engine.getSnapshot().seconds).toBe(40);
  });

  test("autoStart false waits for start, and shows the whole duration", () => {
    const w = world();
    const { engine } = engineOf({ duration: 90 }, w, false);
    expect(engine.getSnapshot()).toMatchObject({ status: "idle", seconds: 90 });
    w.advance(30_000);
    expect(engine.getSnapshot().seconds).toBe(90);
    engine.start();
    w.advance(30_000);
    expect(engine.getSnapshot()).toMatchObject({ status: "running", seconds: 60 });
  });

  test("reset goes back and stops; restart goes back and counts", () => {
    const { engine, w } = engineOf({ duration: 30 });
    w.advance(10_000);
    engine.reset();
    expect(engine.getSnapshot()).toMatchObject({ status: "idle", seconds: 30 });
    expect(w.pending()).toBe(0);
    w.advance(10_000);
    expect(engine.getSnapshot().seconds).toBe(30);
    engine.restart();
    w.advance(10_000);
    expect(engine.getSnapshot()).toMatchObject({ status: "running", seconds: 20 });
  });

  test("a finished count can be started again with restart, and completes again", () => {
    let completed = 0;
    const { engine, w } = engineOf({ duration: 2, onComplete: () => completed++ });
    w.advance(2_000);
    expect(completed).toBe(1);
    engine.restart();
    w.advance(2_000);
    expect(completed).toBe(2);
  });

  test("the smallest unit sets the pace and the rounding", () => {
    const ticks: number[] = [];
    const { engine, w } = engineOf({
      duration: 150,
      granularity: "minutes",
      onTick: (seconds) => ticks.push(seconds),
    });
    // 150 seconds is two and a half minutes, which is shown as three.
    expect(engine.getSnapshot().seconds).toBe(180);
    w.advance(30_000);
    expect(engine.getSnapshot().seconds).toBe(120);
    w.advance(60_000);
    expect(engine.getSnapshot().seconds).toBe(60);
    expect(ticks).toEqual([180, 120, 60]);
  });

  test("stop clears the timer, so nothing leaks after it unmounts", () => {
    const { engine, w } = engineOf({ duration: 30 });
    expect(w.pending()).toBe(1);
    engine.stop();
    expect(w.pending()).toBe(0);
  });

  test("a count with nothing to count to never starts", () => {
    const { engine } = engineOf({});
    expect(engine.getSnapshot()).toMatchObject({ status: "idle", seconds: undefined });
  });

  test("the server and the first client render agree: the whole duration, or nothing", () => {
    expect(new CountdownEngine({ duration: 90 }).getServerSnapshot()).toMatchObject({
      ready: false,
      seconds: 90,
    });
    expect(new CountdownEngine({ to: Date.now() + 5000 }).getServerSnapshot()).toMatchObject({
      ready: false,
      seconds: undefined,
    });
  });

  test("a clock of your own replaces the device's", () => {
    const w = world();
    // The device is a minute behind the server.
    const clock = serverClock(w.time + 60_000, w.time);
    const real = Date.now;
    expect(Math.abs(clock() - (real() + 60_000))).toBeLessThan(50);
    const { engine } = engineOf({ to: 5_000_000, now: () => w.time + 60_000 }, w);
    expect(engine.getSnapshot().seconds).toBe(Math.ceil((5_000_000 - w.time - 60_000) / 1000));
  });
});

describe("the messages of a countdown", () => {
  test("Arabic counts take the one, two, few and many forms of the noun", () => {
    expect(ar.countdownCount("hours", 1)).toBe("ساعة واحدة");
    expect(ar.countdownCount("hours", 2)).toBe("ساعتان");
    expect(ar.countdownCount("hours", 3)).toBe("3 ساعات");
    expect(ar.countdownCount("hours", 10)).toBe("10 ساعات");
    expect(ar.countdownCount("hours", 11)).toBe("11 ساعة");
    expect(ar.countdownCount("hours", 100)).toBe("100 ساعة");
    expect(ar.countdownCount("hours", 103)).toBe("103 ساعات");
    expect(ar.countdownCount("days", 1)).toBe("يوم واحد");
    expect(ar.countdownCount("days", 2)).toBe("يومان");
    expect(ar.countdownCount("days", 5)).toBe("5 أيام");
    expect(ar.countdownCount("days", 12)).toBe("12 يومًا");
    expect(ar.countdownCount("minutes", 2)).toBe("دقيقتان");
    expect(ar.countdownCount("minutes", 7)).toBe("7 دقائق");
    expect(ar.countdownCount("minutes", 30)).toBe("30 دقيقة");
    expect(ar.countdownCount("seconds", 1)).toBe("ثانية واحدة");
    expect(ar.countdownCount("seconds", 4)).toBe("4 ثوانٍ");
    expect(ar.countdownCount("seconds", 0)).toBe("0 ثانية");
  });

  test("English counts take one or many", () => {
    expect(en.countdownCount("hours", 1)).toBe("1 hour");
    expect(en.countdownCount("hours", 3)).toBe("3 hours");
    expect(en.countdownCount("seconds", 0)).toBe("0 seconds");
    expect(en.countdownCount("days", 1_200)).toBe("1,200 days");
  });

  test("counts are joined with the conjunction of the language", () => {
    expect(en.countdownJoin(["3 hours", "4 minutes"])).toBe("3 hours and 4 minutes");
    expect(en.countdownJoin(["1 day", "3 hours", "4 minutes"])).toBe(
      "1 day, 3 hours and 4 minutes",
    );
    expect(en.countdownJoin(["1 hour"])).toBe("1 hour");
    expect(ar.countdownJoin(["3 ساعات", "4 دقائق"])).toBe("3 ساعات و4 دقائق");
  });

  test("the names of the units come in a long and a short style", () => {
    expect(en.countdownUnit("hours", "long")).toBe("Hours");
    expect(en.countdownUnit("hours", "short")).toBe("h");
    expect(ar.countdownUnit("minutes", "long")).toBe("دقائق");
    expect(ar.countdownUnit("minutes", "short")).toBe("د");
  });
});

const html = (props: Partial<React.ComponentProps<typeof Countdown>> = {}) =>
  renderToStaticMarkup(<Countdown duration={7_384} {...props} />);

describe("Countdown on the server", () => {
  test("is a timer with a name, that does not announce itself", () => {
    const out = html();
    expect(out).toContain('role="timer"');
    expect(out).toContain('aria-live="off"');
    expect(out).toContain('aria-label="Time remaining"');
    expect(html({ label: "Sale ends in" })).toContain('aria-label="Sale ends in"');
  });

  test("a duration renders as a fixed template: the whole duration, in boxes with names", () => {
    const out = html();
    // Two hours, three minutes and four seconds, with days left in at zero.
    expect(out.match(/data-slot="countdown-unit"/g)?.length).toBe(4);
    for (const name of ["Days", "Hours", "Minutes", "Seconds"]) expect(out).toContain(name);
    expect(out).toContain("data-pending");
    expect(out).toContain('data-status="idle"');
  });

  test("a moment has nothing to show before it mounts, so it shows dashes", () => {
    const out = html({ duration: undefined, to: "2099-01-01T00:00:00Z" });
    expect(out).toContain(">-</span>");
    expect(out).not.toContain("<time datetime");
  });

  test("the spoken time is one text, and the digits are hidden from a screen reader", () => {
    const out = html({ units: ["hours", "minutes", "seconds"] });
    // The seconds are left out while a minute or more is left, so the words change once a minute.
    expect(out).toContain('<time class="sr-only">2 hours and 3 minutes remaining</time>');
    expect(out).toContain('aria-hidden="true"');
  });

  test("the digits of a unit stay in reading order in a page in either direction", () => {
    expect(html()).toContain('dir="ltr"');
    expect(html({ format: "clock" })).toContain('dir="ltr"');
  });

  test("units, leading zeros and digits are chosen by props", () => {
    const out = html({ units: ["minutes", "seconds"], hideLeadingZeros: true });
    expect(out.match(/data-slot="countdown-unit"/g)?.length).toBe(2);
    expect(out).toContain("Minutes");
    expect(out).not.toContain("Hours");
    const dashes = html({ duration: undefined, to: "2099-01-01T00:00:00Z", minDigits: 3 });
    expect(dashes.match(/>-<\/span>/g)?.length).toBe(12);
  });

  test("the clock format is one line, and the text format is words", () => {
    const clock = html({ format: "clock", units: ["hours", "minutes", "seconds"] });
    expect(clock).toContain('data-slot="countdown-clock"');
    expect(clock).not.toContain("Hours");
    const text = html({ format: "text", units: ["hours", "minutes"] });
    expect(text).toContain('data-slot="countdown-text"');
  });

  test("the separator and the labels can be changed or removed", () => {
    const out = html({ separator: "·", labels: false });
    expect(out).toContain("·");
    expect(out).not.toContain('data-slot="countdown-label"');
    expect(html({ separator: false })).not.toContain('data-slot="countdown-separator"');
    expect(html({ labels: "short" })).toContain(">d</span>");
  });

  test("Arabic names the units in Arabic, and numerals can be Eastern", () => {
    const out = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <Countdown duration={90} numerals="arabic" />
      </MessagesProvider>,
    );
    expect(out).toContain("ساعات");
    expect(out).toContain("الوقت المتبقي");
    expect(out).toContain('aria-label="الوقت المتبقي"');
    expect(out).toContain("المتبقي");
    const text = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <Countdown duration={90} numerals="arabic" format="text" />
      </MessagesProvider>,
    );
    expect(text).toContain("دقيقة واحدة و٣٠ ثانية");
  });

  test("size and variant are data attributes and classes from tokens", () => {
    const out = html({ size: "lg", variant: "outline" });
    expect(out).toContain('data-size="lg"');
    expect(out).toContain('data-variant="outline"');
    expect(html({ variant: "success", format: "clock" })).toContain("bg-success");
  });
});

describe("Countdown source", () => {
  test("every class is written out, and the corners come from tokens", () => {
    expect(source).not.toMatch(/className=\{?`/);
    expect(source).not.toMatch(/rounded-(sm|md|lg|xl|2xl|full)\b/);
    expect(source).toContain("rounded-(--ok-radius-control)");
    expect(source).toContain("rounded-(--ok-radius-badge)");
    expect(source).toContain("tabular-nums");
  });

  test("it counts by the clock and never subtracts from a stored number", () => {
    const engine = readFileSync("registry/okui/lib/countdown.ts", "utf8");
    expect(engine).toContain("this.deadline - this.now()");
    expect(engine).not.toMatch(
      /seconds\s*-=|remaining\s*-=|\w--(?![\w-])|(?<![\w-])--[A-Za-z_]\w*(?![\w-])/,
    );
  });

  test("the engine loads no motion and no React", () => {
    const engine = readFileSync("registry/okui/lib/countdown.ts", "utf8");
    expect(engine).not.toMatch(/from\s+["'](react|motion)/);
  });
});
