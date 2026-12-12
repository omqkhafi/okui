// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { SlotPicker, type SlotPickerDay } from "../../registry/okui/components/slot-picker";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/slot-picker.tsx", "utf8");

const times = ["10:00", "11:00", "12:00", "13:00"];
const make = (start: string, count: number, available = (at: number) => at + 1): SlotPickerDay[] =>
  Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.parse(`${start}T00:00:00Z`) + index * 86_400_000);
    return {
      date: date.toISOString().slice(0, 10),
      slots: times.map((time, at) => ({ time, available: available(at), capacity: 4 })),
    };
  });

const html = (props: Partial<React.ComponentProps<typeof SlotPicker>> = {}) =>
  renderToStaticMarkup(<SlotPicker days={make("2026-12-16", 7)} {...props} />);

describe("SlotPicker", () => {
  test("shows the days as radios named by their full date, and asks for a day first", () => {
    const out = html();
    expect(out).toContain('data-slot="slot-picker"');
    expect(out.match(/role="radio"/g)).toHaveLength(7);
    expect(out).toContain('aria-label="Wednesday, December 16, 2026"');
    expect(out).toContain(en.slotChooseDay);
    expect(out).not.toContain('data-slot="slot-picker-times"');
  });

  test("the heading names the months a page covers", () => {
    expect(html()).toContain("December 2026");
    const across = html({ days: make("2026-12-30", 7) });
    expect(across).toContain("December 2026 – January 2027");
  });

  test("a day shows its times with the places left, and a low one is marked", () => {
    const out = html({ defaultDay: "2026-12-16" });
    expect(out).toContain('data-slot="slot-picker-times"');
    expect(out).toContain(en.slotTimes("Wednesday, December 16, 2026"));
    for (const time of times) expect(out).toContain(time);
    expect(out).toContain("1 available");
    expect(out).toContain("4 available");
    // One place of four is a quarter, which is low; four of four is not.
    expect(out.match(/data-low=""/g)).toHaveLength(1);
  });

  test("a time with no place left says it is full and cannot be chosen", () => {
    const out = html({
      days: make("2026-12-16", 7, (at) => (at === 3 ? 0 : 2)),
      defaultDay: "2026-12-16",
    });
    expect(out).toContain(en.slotFull);
    expect(out).toMatch(/data-disabled=""[^>]*>[^]*?13:00/);
  });

  test("a day with every time full cannot be chosen", () => {
    const days = make("2026-12-16", 3);
    days[1] = { ...days[1]!, slots: days[1]!.slots.map((slot) => ({ ...slot, available: 0 })) };
    const out = html({ days });
    expect(out.match(/data-disabled=""/g)?.length).toBeGreaterThanOrEqual(1);
  });

  test("a value marks its day and its time and fills the form field", () => {
    const out = html({ defaultValue: "2026-12-17T11:00", name: "visit" });
    expect(out).toContain('data-slot="slot-picker-times"');
    expect(out).toContain('type="hidden"');
    expect(out).toContain('name="visit"');
    expect(out).toContain('value="2026-12-17T11:00"');
  });

  test("with no name nothing is sent, and with no time chosen nothing is sent either", () => {
    expect(html({ defaultValue: "2026-12-17T11:00" })).not.toContain('type="hidden"');
    expect(html({ name: "visit" })).not.toContain('type="hidden"');
  });

  test("pageSize limits the strip and the earlier arrow waits at the start", () => {
    const out = html({ days: make("2026-12-14", 14), pageSize: 5 });
    expect(out.match(/role="radio"/g)).toHaveLength(5);
    expect(out).toMatch(
      /aria-label="Earlier days"[^>]*disabled=""|disabled=""[^>]*aria-label="Earlier days"/,
    );
    expect(out).not.toMatch(
      /aria-label="Later days"[^>]*disabled=""|disabled=""[^>]*aria-label="Later days"/,
    );
  });

  test("a chosen day on a later page opens on that page", () => {
    const out = html({ days: make("2026-12-14", 14), pageSize: 5, defaultDay: "2026-12-26" });
    expect(out).toContain("Saturday, December 26, 2026");
    expect(out).not.toContain("Monday, December 14, 2026");
  });

  test("disabled stops every choice and both arrows", () => {
    const out = html({ disabled: true, defaultDay: "2026-12-16" });
    expect(out.match(/aria-label="(Earlier|Later) days"/g)).toHaveLength(2);
    expect(out.match(/data-disabled=""/g)!.length).toBeGreaterThan(8);
  });

  test("no days says so", () => {
    expect(html({ days: [] })).toContain(en.slotNoDays);
  });

  test("a group name is given with aria-label or aria-labelledby", () => {
    expect(html({ "aria-label": "Visit time" })).toContain('role="group"');
    expect(html()).not.toContain('role="group"');
  });

  test("speaks Arabic on an Arabic page", () => {
    const out = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <SlotPicker days={make("2026-12-16", 7)} defaultDay="2026-12-16" />
      </MessagesProvider>,
    );
    expect(out).toContain(ar.earlierDays);
    expect(out).toContain(ar.slotsAvailable(1));
  });
});

describe("the text of a Slot picker", () => {
  test("the places left read in both languages with the right plural", () => {
    expect(en.slotsAvailable(1)).toBe("1 available");
    expect(en.slotsAvailable(5)).toBe("5 available");
    expect(ar.slotsAvailable(1)).toBe("مكان واحد متاح");
    expect(ar.slotsAvailable(2)).toBe("مكانان متاحان");
    expect(ar.slotsAvailable(5)).toBe("5 أماكن متاحة");
    expect(ar.slotsAvailable(12)).toBe("12 مكانًا متاحًا");
  });
});

describe("the source of a Slot picker", () => {
  test("uses the radio parts of UI SDK, and no physical direction", () => {
    expect(source).toContain('from "@ui-sdk/react/radio"');
    expect(source).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b/);
  });

  test("keeps no text of its own: the names come from the messages", () => {
    expect(source).toContain("messages.slotDays");
    expect(source).toContain("messages.earlierDays");
  });

  test("nothing is set to play on the first paint, so the picker is still until it is used", () => {
    const out = html({ defaultValue: "2026-12-16T10:00" });
    expect(out).not.toContain("data-enter");
    expect(out).not.toContain("data-flow");
    // The classes are there for the first move, and the rules need the attributes to play.
    expect(out).toContain("ok-rise");
    expect(out).toContain("ok-slide");
    expect(out).toContain("ok-grow");
  });

  test("the entrances are in the foundation, once, only when motion is allowed", () => {
    const css = readFileSync("registry/okui/styles/foundation.css", "utf8");
    const media = css.slice(css.indexOf("@media (prefers-reduced-motion: no-preference)"));
    for (const rule of [".ok-rise[data-enter]", ".ok-slide[data-flow]", ".ok-grow[data-enter]"])
      expect(media).toContain(rule);
    for (const frames of ["ok-rise-in", "ok-slide-in", "ok-bar-grow"])
      expect(css).toContain(`@keyframes ${frames}`);
    expect(css.match(/@media \(prefers-reduced-motion: no-preference\)/g)).toHaveLength(1);
    // A keyframe with only a `from` ends at the element's own style, so a dimmed time stays dimmed.
    expect(css).not.toMatch(/@keyframes ok-rise-in\s*\{[^}]*\bto\b/);
  });
});
