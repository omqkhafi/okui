// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { Chart, RollingText } from "../../registry/okui/components/chart";
import { ChartBrush } from "../../registry/okui/components/chart-brush";
import { Line, LineChart } from "../../registry/okui/components/line-chart";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const sources = [
  "registry/okui/components/chart.tsx",
  "registry/okui/components/line-chart.tsx",
  "registry/okui/lib/chart-core.ts",
  "registry/okui/components/chart-reference.tsx",
  "registry/okui/components/chart-band.tsx",
  "registry/okui/components/chart-trend.tsx",
  "registry/okui/components/chart-annotations.tsx",
  "registry/okui/components/chart-brush.tsx",
  "registry/okui/components/chart-projection.tsx",
  "registry/okui/lib/chart-motion.ts",
].map((path) => [path, readFileSync(path, "utf8")] as const);

const data = [
  { date: new Date(Date.UTC(2026, 0, 1)), visits: 10 },
  { date: new Date(Date.UTC(2026, 0, 2)), visits: 20 },
];

// A server render has no size yet, so it holds the box, the summary, the hint and the live region,
// and nothing of the drawing. The drawing, the keyboard and the direction are checked in the browser
// (tests/e2e/line-chart.e2e.ts).
describe("LineChart on the server", () => {
  const html = (lang: string, props: Partial<Parameters<typeof LineChart>[0]> = {}) =>
    renderToStaticMarkup(
      <MessagesProvider lang={lang}>
        <LineChart data={data} aria-label="Visits" {...props}>
          <Line dataKey="visits" />
        </LineChart>
      </MessagesProvider>,
    );

  test("a decorative chart is a picture: inert, with no summary, hint, status or table", () => {
    expect(html("en")).toContain(en.chartKeyboardHint);
    const out = renderToStaticMarkup(
      <LineChart decorative data={data}>
        <Line dataKey="visits" />
      </LineChart>,
    );
    expect(out).toMatch(/<div[^>]*data-slot="chart"[^>]*\sinert=""/);
    expect(out).not.toContain("sr-only");
    expect(html("en")).not.toContain("inert");
  });

  test("the chart is transparent by default, and surface puts it on a raised panel", () => {
    const off = html("en");
    expect(off).not.toContain("--ok-surface-raised");
    expect(off).not.toContain("shadow-");
    expect(off).not.toContain("p-(--ok-space-inset-md)");
    expect(off).toContain("text-foreground");
    expect(html("en", { surface: false })).toBe(off);
    const on = html("en", { surface: true });
    // A raised surface: the raised fill and exactly `shadow-md`, no edge and no look to choose.
    expect(on).toContain("bg-(--ok-surface-raised)");
    expect(on).toMatch(/(?:^|[\s"])shadow-md(?:[\s"])/);
    expect(on).toContain("p-(--ok-space-inset-md)");
    expect(on).not.toMatch(/(?:^|[\s"])border(?:[\s"])/);
    expect(on).not.toContain("bg-card");
  });

  test("the panel is one flat style: the look of the page does not change it", () => {
    const within = (variant: "soft" | "bare") =>
      renderToStaticMarkup(
        <FieldLookProvider variant={variant}>
          <LineChart data={data} aria-label="Visits" surface>
            <Line dataKey="visits" />
          </LineChart>
        </FieldLookProvider>,
      );
    const soft = within("soft");
    expect(within("bare")).toBe(soft);
    expect(soft).toContain("shadow-md");
    expect(soft).not.toContain("bg-transparent");
  });

  test("the summary and the keyboard hint are in the language of the page", () => {
    expect(html("en")).toContain(en.chartKeyboardHint);
    expect(html("en")).toContain(
      `${en.lineChartName}: ${en.chartSummary(en.lineChartName, 0, 2, "Jan 1, 2026", "Jan 2, 2026").slice(en.lineChartName.length + 2)}`,
    );
    expect(html("ar")).toContain(ar.chartKeyboardHint);
    expect(html("ar")).toContain(ar.lineChartName);
    expect(html("ar")).not.toContain(en.chartKeyboardHint);
  });

  test("the drawing is not in the markup before it is measured", () => {
    expect(html("en")).not.toContain("<svg");
    expect(html("en")).not.toContain('data-slot="chart-plot"');
  });

  test("a loading chart says so, in the language, and is busy", () => {
    expect(html("en", { status: "loading" })).toContain(en.chartLoading);
    expect(html("ar", { status: "loading" })).toContain(ar.chartLoading);
    expect(html("en", { status: "loading" })).toContain('aria-busy="true"');
    expect(html("en", { status: "loading", loadingLabel: false })).not.toContain(en.chartLoading);
    expect(html("en", { status: "loading", loadingLabel: "Wait" })).toContain("Wait");
  });

  test("a chart with no rows says so", () => {
    expect(html("en", { data: [] })).toContain(en.chartNoData);
    expect(html("ar", { data: [] })).toContain(ar.chartNoData);
    expect(html("en", { data: [], emptyLabel: "Nothing yet" })).toContain("Nothing yet");
  });

  test("an explicit direction is set on the root, and auto sets none", () => {
    expect(html("en", { dir: "rtl" })).toContain('dir="rtl"');
    expect(html("en", { dir: "ltr" })).toContain('dir="ltr"');
    expect(html("en")).not.toMatch(/data-slot="chart"[^>]*dir=/);
  });

  test("the name of the kind of chart can be changed", () => {
    expect(
      renderToStaticMarkup(<Chart data={data} aria-label="x" name="Sales over time" />),
    ).toContain("Sales over time");
  });
});

describe("chart messages", () => {
  test("every chart message has an English and an Arabic text", () => {
    const keys = Object.keys(en).filter(
      (key) => key.startsWith("chart") || key.startsWith("lineChart"),
    );
    expect(keys.length).toBeGreaterThanOrEqual(13);
    for (const key of keys) {
      expect(typeof (ar as Record<string, unknown>)[key]).toBe(
        typeof (en as Record<string, unknown>)[key],
      );
    }
  });

  test("the counts take the plural forms of the language", () => {
    expect(en.chartSummary("Line chart", 2, 1, "a", "b")).toContain("1 point,");
    expect(en.chartSummary("Line chart", 2, 5, "a", "b")).toContain("5 points");
    expect(ar.chartSummary("رسم", 1, 1, "أ", "ب")).toContain("سلسلة واحدة");
    expect(ar.chartSummary("رسم", 2, 2, "أ", "ب")).toContain("نقطتان");
    expect(ar.chartSummary("رسم", 3, 3, "أ", "ب")).toContain("3 نقاط");
    expect(ar.chartSummary("رسم", 3, 12, "أ", "ب")).toContain("12 نقطة");
  });

  test("a point is announced with its place and its values", () => {
    expect(en.chartPointAnnouncement("Jan 2", 2, 30, "Visits 20")).toBe(
      "Jan 2, 2 of 30: Visits 20",
    );
    expect(ar.chartPointAnnouncement("2 يناير", 2, 30, "الزيارات 20")).toBe(
      "2 يناير، 2 من 30: الزيارات 20",
    );
  });
});

describe("ChartBrush on the server", () => {
  const html = (lang: string) =>
    renderToStaticMarkup(
      <MessagesProvider lang={lang}>
        <ChartBrush length={10} formatLabel={(index) => `row ${index}`} />
      </MessagesProvider>,
    );

  test("it has two named handles and says the range in the language of the page", () => {
    for (const [lang, messages] of [
      ["en", en],
      ["ar", ar],
    ] as const) {
      const out = html(lang);
      expect(out).toContain(messages.chartBrushLabel);
      expect(out).toContain(messages.chartBrushStart);
      expect(out).toContain(messages.chartBrushEnd);
      expect(out).toContain(messages.chartBrushRange("row 0", "row 9"));
    }
  });
});

// Everything that is not a series color comes from a theme token, so the charts follow the base, the
// accent, the shape, the radius and the light and dark themes. Only the palette table of the core,
// which is the series colors, may hold a color of its own.
// A chart's own file joins this list when it holds no color of its own; the area and bar charts add theirs.
const chartFiles = [
  "registry/okui/components/chart.tsx",
  "registry/okui/components/line-chart.tsx",
  "registry/okui/components/chart-reference.tsx",
  "registry/okui/components/chart-band.tsx",
  "registry/okui/components/chart-trend.tsx",
  "registry/okui/components/chart-annotations.tsx",
  "registry/okui/components/chart-brush.tsx",
  "registry/okui/components/chart-profit-loss.tsx",
  "registry/okui/components/chart-selection.tsx",
  "registry/okui/components/chart-projection.tsx",
  "registry/okui/lib/chart-motion.ts",
  "registry/okui/lib/chart-core.ts",
  "registry/okui/components/bar-chart.tsx",
  "registry/okui/lib/bar-chart-core.ts",
  "registry/okui/components/area-chart.tsx",
  "registry/okui/components/chart-background.tsx",
  "registry/okui/components/chart-dither.tsx",
  "registry/okui/components/chart-patterns.tsx",
  "registry/okui/lib/area-chart-core.ts",
  "registry/okui/components/sankey-chart.tsx",
  "registry/okui/lib/sankey-core.ts",
  "registry/okui/lib/chart-fills.ts",
];

describe("chart colors come from the theme", () => {
  const literal =
    /["'`](?:white|black)["'`]|#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(|\b(?:bg|text|fill|stroke|border)-(?:white|black)\b/;
  for (const path of chartFiles) {
    test(`${path} has no color of its own`, () => {
      let source = readFileSync(path, "utf8");
      if (path.endsWith("chart-core.ts")) {
        // The palette table is the one place a series color is written out.
        source = source.replace(/const CHART_PALETTES[\s\S]*?\n\};\n/, "");
      }
      const lines = source
        .split("\n")
        .filter((line) => !line.trim().startsWith("//") && !line.trim().startsWith("*"));
      const hits = lines.filter((line) => literal.test(line));
      expect(hits.map((line) => line.trim())).toEqual([]);
    });
  }
});

describe("chart sources", () => {
  for (const [path, source] of sources) {
    test(`${path} has no physical class or property`, () => {
      expect(findPhysical(source, path)).toEqual([]);
    });

    test(`${path} has no English string of its own and no hard-coded locale`, () => {
      expect(source).not.toMatch(/toLocale(Date|Time)?String\(/);
      expect(source).not.toMatch(/["'`]en-US["'`]/);
      expect(source).not.toMatch(/@base-ui|number-flow|shimmering/);
    });
  }

  test("a series draws in with the clip reveal of the reference: 1100 ms on its easing, stilled by reduced motion", () => {
    const [, chart] = sources[0]!;
    expect(chart).toContain("duration-(--ok-chart-reveal-dur) ease-(--ok-chart-reveal-ease)");
    expect(chart).toContain("motion-reduce:duration-0");
    expect(chart).toContain("motion-reduce:transition-none");
    // Springs are options a reader may pass, never numbers written into the chart.
    expect(chart).not.toMatch(/(stiffness|damping):\s*\d/);
  });
});

describe("the motion of a chart", () => {
  test("a text rolls character by character, in a box that keeps the width of its characters", () => {
    const html = renderToStaticMarkup(<RollingText text="1,234" />);
    expect(html).toContain('data-slot="chart-roll"');
    expect(html).toContain('dir="ltr"');
    expect(html.match(/inline-grid/g)).toHaveLength(5);
    // Only the new character is in a cell at rest: nothing is leaving before the first change.
    expect(html).not.toContain('aria-hidden="true"');
    for (const char of ["1", ",", "2", "3", "4"]) expect(html).toContain(`>${char}</span>`);
  });

  test("only the numbers of a text roll: the words keep their letters joined and their order", () => {
    const html = renderToStaticMarkup(<RollingText text="14 يناير 2026" />);
    expect(html).toContain("يناير");
    expect(html.match(/inline-grid/g)).toHaveLength(6);
    expect(html).toContain("whitespace-pre");
    const plain = renderToStaticMarkup(<RollingText text="Jan 19, 2026" />);
    expect(plain).toContain("Jan ");
    // "19," and "2026" are the two numbers.
    expect(plain.match(/inline-grid/g)).toHaveLength(7);
  });

  test("data changes ease on the reference's curve and the way to ready runs in four timed steps", async () => {
    const { cubicBezier, easeData, LOAD_STEPS } =
      await import("../../registry/okui/lib/chart-motion");
    expect(easeData(0)).toBe(0);
    expect(easeData(1)).toBe(1);
    expect(easeData(0.5)).toBeCloseTo(0.5, 2);
    // Slow at both ends, fast in the middle: the curve of cubic-bezier(0.85, 0, 0.15, 1).
    expect(easeData(0.1)).toBeLessThan(0.05);
    expect(easeData(0.9)).toBeGreaterThan(0.95);
    let last = 0;
    for (let step = 1; step <= 20; step += 1) {
      const value = cubicBezier(0.85, 0, 0.15, 1)(step / 20);
      expect(value).toBeGreaterThanOrEqual(last);
      last = value;
    }
    expect(LOAD_STEPS).toEqual({ exit: 450, tween: 500, reveal: 1100 });
  });

  test("the roll, the spring and the tweens stand still under reduced motion", () => {
    const chart = readFileSync("registry/okui/components/chart.tsx", "utf8");
    const motion = readFileSync("registry/okui/lib/chart-motion.ts", "utf8");
    expect(chart).toContain("leaving: reduced ? null : shown.char");
    expect(chart).toContain("if (run === 0 || reduced) return;");
    expect(chart).toContain("const tweening = yDomainTween && ready && width > 0 && !reduced;");
    expect(motion).toContain("return reduced ? target : value;");
    expect(motion).toContain("(prefers-reduced-motion: reduce)");
    // The roll and the pointer spring use the motion constants of the library, not numbers of their own.
    expect(chart).toContain("DURATION_MS.menu");
    expect(chart).toContain("EASE_OUT");
    expect(motion).toContain("SPRING_GLIDE");
  });

  test("the tooltip has a heading, a divider, a row for each series and the notes after them", () => {
    const chart = readFileSync("registry/okui/components/chart.tsx", "utf8");
    const panel = chart.slice(chart.indexOf("function TooltipBody"));
    const order = [
      "const headline",
      "{headline}",
      "rows.map((row) => (",
      "point.notes.slice(0, TOOLTIP_NOTES).map(",
    ].map((needle) => panel.indexOf(needle));
    expect(order.every((index) => index >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // A series with no value at the point has no row and no dot.
    expect(panel).toMatch(/point\.rows\s*\.filter\(\(row\) => row\.value !== null\)/);
    expect(panel).toContain('row.y !== null && row.kind !== "bar"');
  });
});
