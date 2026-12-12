// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { GanttChart, type GanttChartProps } from "../../registry/okui/components/gantt-chart";
import { GanttAxis, GanttGrid, GanttToday } from "../../registry/okui/components/gantt-chart-axis";
import { GanttBars } from "../../registry/okui/components/gantt-chart-bars";
import { ganttLegendItems } from "../../registry/okui/components/gantt-chart-fill";
import { GanttLabels } from "../../registry/okui/components/gantt-chart-labels";
import { GanttDeadline, GanttWeekends } from "../../registry/okui/components/gantt-chart-overlays";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import {
  ganttDataExtent,
  ganttFormatters,
  ganttHoverAt,
  ganttLabelColor,
  ganttLabelOpacity,
  ganttLayoutRow,
  ganttLinkGeometry,
  ganttNearStart,
  ganttPanBounds,
  ganttPinchView,
  ganttScaleViewport,
  GANTT_SCALES,
  ganttSegmentNotches,
  ganttSegmentProgress,
  ganttTierTicks,
  ganttWeekendRuns,
  ganttWeekStart,
  normalizeGanttRows,
} from "../../registry/okui/lib/gantt-chart-core";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const TODAY = new Date(2026, 11, 1);

const data = [
  { id: "a", name: "Design", start: "2026-11-25", end: "2026-12-04", progress: 0.5 },
  { id: "b", name: "Build", start: "2026-12-05", end: null, dependencies: ["a"] },
];

const layout = () => normalizeGanttRows(data).map((row, i) => ganttLayoutRow(row, i, TODAY));

const render = (props: Partial<GanttChartProps<(typeof data)[number]>> = {}, lang = "en") =>
  renderToStaticMarkup(
    <MessagesProvider lang={lang as "en" | "ar"}>
      <GanttChart aria-label="Plan" data={data} today={TODAY} {...props}>
        <GanttLabels title="Task" />
        <GanttAxis position="top" />
        <GanttToday />
        <GanttGrid />
        <GanttWeekends />
        <GanttDeadline date="2026-12-15" label="Code freeze" />
        <GanttBars />
        <GanttAxis />
      </GanttChart>
    </MessagesProvider>,
  );

describe("Gantt chart core", () => {
  test("rows take start and end, or segments, and drop bad dates", () => {
    const rows = normalizeGanttRows([
      { id: "a", name: "A", start: "2026-12-01", end: "2026-11-01" },
      {
        id: "b",
        name: "B",
        segments: [
          { start: "2026-12-10", end: "2026-12-12" },
          { start: "nope" },
          { start: "2026-12-01", end: "2026-12-03", progress: 4 },
        ],
        dependencies: ["a", { id: "c", type: "SS" }],
      },
    ]);
    expect(rows[0]?.segments).toEqual([]);
    expect(rows[1]?.segments.map((s) => s.start.getDate())).toEqual([1, 10]);
    expect(rows[1]?.segments[0]?.progress).toBe(1);
    expect(rows[1]?.dependencies.map((d) => d.type)).toEqual(["FS", "SS"]);
  });

  test("a scale shows the days after today, and the reveal adds the previous week or month", () => {
    const week = ganttScaleViewport(GANTT_SCALES.week, TODAY, true);
    expect([week.start.getDate(), week.end.getDate()]).toEqual([24, 15]);
    const month = ganttScaleViewport(GANTT_SCALES.month, TODAY, true);
    expect([month.start.getMonth(), month.start.getDate()]).toEqual([10, 1]);
  });

  test("week ticks land on the first day of the week given", () => {
    const end = new Date(2026, 11, 31);
    for (const first of [1, 6]) {
      expect(ganttTierTicks("week", TODAY, end, first).every((d) => d.getDay() === first)).toBe(
        true,
      );
    }
    expect(ganttWeekStart("en-US")).toBe(1);
    expect(ganttWeekStart("ar-EG")).toBeGreaterThanOrEqual(0);
  });

  test("rows are laid out in days from today", () => {
    const [design, build] = layout();
    expect([design?.start, design?.end]).toEqual([-6, 3]);
    expect([build?.start, build?.end]).toEqual([4, null]);
    expect(ganttDataExtent(layout(), 28)).toEqual({ start: -6, end: 32 });
  });

  test("row progress is spread over the row, and a segment's own wins", () => {
    const [design] = layout();
    const seg = design!.segments[0]!;
    expect(ganttSegmentProgress(seg, { progress: 0.5 }, -6, 3)).toBe(0.5);
    expect(
      ganttSegmentProgress({ ...seg, segment: { ...seg.segment, progress: 0.2 } }, {}, -6, 3),
    ).toBe(0.2);
    expect(ganttSegmentProgress(seg, {}, -6, 3)).toBeUndefined();
  });

  test("notches stay inside the segment", () => {
    expect(
      ganttSegmentNotches(["2026-12-02", "2026-12-05", "2026-12-05", "bad"], TODAY, 0, 10),
    ).toEqual([4]);
  });

  test("a pointer hits a row and a whole day, held inside the view", () => {
    expect(ganttHoverAt({ x: 0, y: 50 }, 0, 10, 100, 44, 2)).toEqual({ row: 1, day: 0, x: 5 });
    expect(ganttHoverAt({ x: 500, y: -5 }, 0, 10, 100, 44, 2)).toMatchObject({ row: 0, day: 9 });
  });

  test("panning stops past the first and last bar, and pinching keeps the day under the fingers", () => {
    expect(ganttPanBounds({ start: -10, end: 40 }, 0, 28, 7)).toEqual({ min: -17, max: 19 });
    expect(ganttPanBounds(null, 0, 28, 7)).toEqual({ min: 0, max: 0 });
    const next = ganttPinchView({
      b0: 0,
      b1: 28,
      t0: 0,
      t1: 28,
      factor: 0.5,
      anchor: 0.5,
      minSpan: 7,
      maxSpan: 180,
    });
    expect(next).toEqual({ zoom: 0.5, pan: 0 });
  });

  test("a link runs from the predecessor to the successor", () => {
    const geometry = ganttLinkGeometry(
      { x0: 0, y0: 22, x1: 100, y1: 66, type: "FS" },
      { rowHeight: 44, tip: 4 },
    );
    expect(geometry.d.startsWith("M")).toBe(true);
    expect(geometry.end[1]).toBe(66);
  });

  test("labels fade under the pill and light up near the crosshair", () => {
    expect(ganttLabelOpacity("a", 10, 10, null, 50)).toBe(0);
    expect(ganttLabelOpacity("a", 200, 10, null, 50)).toBe(1);
    expect(ganttLabelColor("a", 0, 0, "a", 80, "red", "red")).toEqual({
      active: true,
      color: "red",
    });
    expect(ganttLabelColor("a", 200, 0, null, 80, "red", "red")).toEqual({ active: false });
  });

  test("weekend days join into runs", () => {
    expect(ganttWeekendRuns(0, 7, (day) => day % 7, [5, 6])).toEqual([{ from: 5, to: 7 }]);
  });

  test("the start handle shows from the day before to a little past the start", () => {
    expect(ganttNearStart(100, 100, 20)).toBe(true);
    expect(ganttNearStart(79, 100, 20)).toBe(false);
    expect(ganttNearStart(140, 100, 20)).toBe(false);
  });

  test("dates read the same way on a server and in a browser", () => {
    const words = ganttFormatters("en-US", en);
    expect(words.day(TODAY)).toBe("Dec 1");
    expect(words.weekdayDay(TODAY)).toBe("Tue 1");
    expect(words.weekdayDate(TODAY)).toBe("Tue, Dec 1");
    expect(ganttFormatters("ar", ar).day(TODAY)).toBe("1 ديسمبر");
  });
});

describe("Gantt chart", () => {
  test("a static render has the labels, a hidden table and a named plot", () => {
    const html = render();
    expect(html).toContain('aria-label="Plan"');
    expect(html).toContain('<div class="sr-only"><table>');
    expect(html).toContain("2 tasks, from Nov 25 to Dec 6.");
    expect(html).toContain("Design");
    expect(html).toContain("Code freeze");
  });

  test("the Arabic render speaks Arabic", () => {
    const html = render({}, "ar");
    expect(html).toContain("مهمتان");
    expect(html).toContain(ar.ganttToday);
    expect(html).not.toContain(">Today<");
  });

  test("without a today the server draws only a placeholder of the same height", () => {
    const html = renderToStaticMarkup(<GanttChart aria-label="Plan" data={data} />);
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("min-height:88px");
  });

  test("the legend lists the kinds and leaves the default out", () => {
    expect(
      ganttLegendItems({ default: { label: "d" }, done: { label: "Done", color: "red" } }),
    ).toEqual([{ kind: "done", label: "Done", value: 0, color: "red" }]);
  });

  test("the source uses no physical classes or English strings of its own", () => {
    for (const file of [
      "components/gantt-chart",
      "components/gantt-chart-axis",
      "components/gantt-chart-bars",
      "components/gantt-chart-connect",
      "components/gantt-chart-context",
      "components/gantt-chart-dependencies",
      "components/gantt-chart-fill",
      "components/gantt-chart-labels",
      "components/gantt-chart-overlays",
      "components/gantt-chart-tooltip",
      "hooks/use-gantt-pan",
      "lib/gantt-chart-core",
    ]) {
      const path = `registry/okui/${file}.${file.startsWith("components") ? "tsx" : "ts"}`;
      const source = readFileSync(path, "utf8");
      expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
      expect(findPhysical(source, path)).toEqual([]);
    }
  });
});
