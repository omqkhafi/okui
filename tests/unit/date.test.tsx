// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Calendar } from "../../registry/okui/components/calendar";
import { DateInput, TimeInput } from "../../registry/okui/components/date-input";
import { DatePicker } from "../../registry/okui/components/date-picker";
import {
  addDays,
  dateProblem,
  datePattern,
  defaultPresets,
  endOfMonth,
  formatDate,
  formatTime,
  matchesDate,
  startOfMonth,
  timeProblem,
} from "../../registry/okui/lib/date";
import { ar, en } from "../../registry/okui/lib/messages";

describe("date helpers", () => {
  test("addDays crosses months, years and leap days", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });

  test("startOfMonth and endOfMonth move by months", () => {
    expect(startOfMonth("2026-12-10")).toBe("2026-12-01");
    expect(startOfMonth("2026-12-10", 1)).toBe("2027-01-01");
    expect(endOfMonth("2026-02-10")).toBe("2026-02-28");
    expect(endOfMonth("2026-12-10", -1)).toBe("2026-11-30");
  });

  test("matchesDate understands every matcher and lists", () => {
    expect(matchesDate("2026-11-06", "2026-11-06")).toBe(true);
    expect(matchesDate("2026-11-06", { from: "2026-11-01", to: "2026-11-10" })).toBe(true);
    expect(matchesDate("2026-11-06", { weekday: [5] })).toBe(true);
    expect(matchesDate("2026-11-07", { weekday: [5] })).toBe(false);
    expect(matchesDate("2026-11-06", { before: "2026-11-07" })).toBe(true);
    expect(matchesDate("2026-11-06", { after: "2026-11-05" })).toBe(true);
    expect(matchesDate("2026-11-06", (date) => date.endsWith("06"))).toBe(true);
    expect(matchesDate("2026-11-06", ["2026-01-01", { weekday: [5] }])).toBe(true);
    expect(matchesDate("2026-11-06", null)).toBe(false);
  });

  test("dateProblem names the first limit a date breaks", () => {
    const limits = { min: "2026-11-01", max: "2026-11-30", unavailable: { weekday: [5] } };
    expect(dateProblem("2026-10-31", limits)).toBe("before");
    expect(dateProblem("2026-12-01", limits)).toBe("after");
    expect(dateProblem("2026-11-06", limits)).toBe("unavailable");
    expect(dateProblem("2026-11-07", limits)).toBeNull();
    expect(dateProblem(null, limits)).toBeNull();
  });

  test("timeProblem compares times as text", () => {
    expect(timeProblem("08:00", { min: "09:00" })).toBe("before");
    expect(timeProblem("18:00", { max: "17:30" })).toBe("after");
    expect(timeProblem("12:00", { min: "09:00", max: "17:30" })).toBeNull();
  });

  test("the built-in shortcuts are counted from today", () => {
    const single = defaultPresets(en, "single", "2026-12-10");
    expect(single.map((preset) => preset.value)).toEqual([
      "2026-12-09",
      "2026-12-10",
      "2026-12-11",
      "2026-12-17",
    ]);
    const range = defaultPresets(en, "range", "2026-12-10");
    expect(range[1]?.value).toEqual(["2026-12-04", "2026-12-10"]);
    expect(range[3]?.value).toEqual(["2026-12-01", "2026-12-31"]);
    expect(range[4]?.value).toEqual(["2026-11-01", "2026-11-30"]);
    expect(defaultPresets(ar, "range", "2026-12-10")[0]?.label).toBe(ar.presetToday);
  });

  test("the pattern follows the order of the language", () => {
    expect(datePattern("en-US", { day: "DD", month: "MM", year: "YYYY" })).toBe("MM/DD/YYYY");
    expect(datePattern("en-GB", { day: "DD", month: "MM", year: "YYYY" })).toBe("DD/MM/YYYY");
    expect(datePattern("ar", { day: ar.dayUnit, month: ar.monthUnit, year: ar.yearUnit })).toBe(
      `${ar.dayUnit}/${ar.monthUnit}/${ar.yearUnit}`,
    );
  });

  test("dates and times are written for a sentence", () => {
    expect(formatDate("2026-11-02", "en")).toBe("Nov 2, 2026");
    expect(formatDate("nonsense", "en")).not.toBe("");
    expect(formatTime("09:30", "en", 12)).toContain("9:30");
    expect(formatTime("17:30", "en", 24)).toBe("17:30");
  });

  test("both languages have every date message", () => {
    for (const messages of [en, ar]) {
      for (const text of [
        messages.dateLabel,
        messages.timeLabel,
        messages.startDate,
        messages.endDate,
        messages.chooseDate,
        messages.clearDate,
        messages.calendarLabel,
        messages.previousMonth,
        messages.nextMonth,
        messages.invalidDate,
        messages.dateUnavailable,
        messages.dateNotAllowed,
      ])
        expect(text.length).toBeGreaterThan(0);
      expect(messages.dateBefore("X")).toContain("X");
      expect(messages.dateAfter("X")).toContain("X");
      expect(messages.timeBefore("X")).toContain("X");
      expect(messages.timeAfter("X")).toContain("X");
    }
  });
});

describe("DateInput and TimeInput", () => {
  test("a date input is a named group of segments", () => {
    const html = renderToStaticMarkup(<DateInput />);
    expect(html).toContain('role="group"');
    expect(html).toContain(`aria-label="${en.dateLabel}"`);
    expect(html).toContain('data-type="day"');
    expect(html).toContain('data-type="month"');
    expect(html).toContain('data-type="year"');
  });

  test("a time input names itself and has hour and minute segments", () => {
    const html = renderToStaticMarkup(<TimeInput />);
    expect(html).toContain(`aria-label="${en.timeLabel}"`);
    expect(html).toContain('data-type="hour"');
    expect(html).toContain('data-type="minute"');
  });

  test("a value and a name give a hidden ISO input", () => {
    const html = renderToStaticMarkup(<DateInput name="due" defaultValue="2026-11-02" />);
    expect(html).toContain('name="due"');
    expect(html).toContain("2026-11-02");
  });

  test("an error is tied to the field as an alert", () => {
    const html = renderToStaticMarkup(<DateInput error="Pick a day" />);
    expect(html).toContain('role="alert"');
    expect(html).toContain("Pick a day");
  });
});

describe("Calendar", () => {
  test("it renders a month with its days and navigation", () => {
    const html = renderToStaticMarkup(<Calendar defaultValue="2026-11-02" />);
    expect(html).toContain("November 2026");
    expect(html).toContain(`aria-label="${en.previousMonth}"`);
    expect(html).toContain(`aria-label="${en.nextMonth}"`);
    expect(html).toContain('role="gridcell"');
  });

  test("it can show two months for a range", () => {
    const html = renderToStaticMarkup(
      <Calendar mode="range" months={2} defaultValue={["2026-11-02", "2026-11-05"]} />,
    );
    expect((html.match(/role="grid"/g) ?? []).length).toBe(2);
  });
});

describe("DatePicker", () => {
  test("it has a named group of parts and a trigger, and the calendar is closed", () => {
    const html = renderToStaticMarkup(<DatePicker />);
    expect(html).toContain(`aria-label="${en.dateLabel}"`);
    expect(html).toContain(`aria-label="${en.chooseDate}"`);
    expect(html).toContain('data-type="month"');
    expect(html).toContain('data-type="day"');
    expect(html).toContain('data-type="year"');
    expect(html).not.toContain('role="dialog"');
  });

  test("the field is a group on the control bundle, soft with a fill step or bare with no box", () => {
    const soft = renderToStaticMarkup(<DatePicker clearable defaultValue="2026-11-02" />);
    expect(soft).toContain("h-(--ok-control-md)");
    expect(soft).toContain("bg-(--ok-fill-2)");
    expect(soft).toContain("--ok-date-picker-field:var(--ok-control-md)");
    expect(soft).not.toContain("inset-shadow-lit");
    const bare = renderToStaticMarkup(<DatePicker variant="bare" />);
    expect(bare).toContain("bg-transparent");
    expect(bare).not.toContain("bg-(--ok-fill-2)");
    expect(renderToStaticMarkup(<DatePicker size="2xl" />)).toContain("h-(--ok-control-2xl)");
  });

  test("the calendar and clear buttons are ghost icon Buttons two rungs below the field", () => {
    const html = renderToStaticMarkup(<DatePicker size="lg" clearable defaultValue="2026-11-02" />);
    expect(html).toContain('data-variant="ghost"');
    expect(html).toContain('data-size="icon-sm"');
    expect(html).toContain(`aria-label="${en.chooseDate}"`);
    expect(html).toContain(`aria-label="${en.clearDate}"`);
  });

  test("a range has a start and an end input", () => {
    const html = renderToStaticMarkup(<DatePicker mode="range" />);
    expect(html).toContain(`aria-label="${en.startDate}"`);
    expect(html).toContain(`aria-label="${en.endDate}"`);
  });

  test("a value shows in the field and is sent under its name", () => {
    const html = renderToStaticMarkup(<DatePicker name="due" defaultValue="2026-11-02" />);
    expect(html).toContain('name="due"');
    expect(html).toContain("2026-11-02");
  });

  test("an error is shown as an alert", () => {
    const html = renderToStaticMarkup(<DatePicker error="Too late" />);
    expect(html).toContain('role="alert"');
    expect(html).toContain("Too late");
  });
});
