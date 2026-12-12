// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  RadarArea,
  RadarAxis,
  RadarChart,
  RadarGrid,
  RadarLabels,
  type RadarChartProps,
  type RadarData,
} from "../../registry/okui/components/radar-chart";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const metrics = [
  { key: "speed", label: "Speed" },
  { key: "power", label: "Power" },
  { key: "technique", label: "Technique" },
];
const data: RadarData[] = [
  { label: "Player A", color: "#3b82f6", values: { speed: 85, power: 70, technique: 90 } },
  { label: "Player B", values: { speed: 65, power: 95 } },
];

const render = (props: Partial<RadarChartProps> = {}, locale: "en" | "ar" = "en") =>
  renderToStaticMarkup(
    <MessagesProvider lang={locale}>
      <RadarChart
        data={data}
        metrics={metrics}
        size={400}
        animate={false}
        aria-label="Players"
        {...props}
      >
        <RadarGrid />
        <RadarAxis />
        <RadarLabels />
        {data.map((item, index) => (
          <RadarArea key={item.label} index={index} />
        ))}
      </RadarChart>
    </MessagesProvider>,
  );

describe("RadarChart markup", () => {
  test("it is one named tab stop, with a hidden drawing, a summary and a hint", () => {
    const html = render();
    expect(html).toContain('role="group"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('aria-label="Players"');
    expect(html).toContain('aria-roledescription="chart"');
    expect(html).toMatch(/<svg aria-hidden="true"/);
    expect(html).toContain("Radar chart: 2 series on 3 metrics.");
    expect(html).toContain(en.radarChartHint);
    expect(html).toContain('aria-live="polite"');
  });

  test("every value is in a table: a row for each series, a column for each metric", () => {
    const html = render();
    expect(html).toContain("<caption>");
    expect(html).toContain('<th scope="col">Speed</th>');
    expect(html).toContain('<th scope="col">Technique</th>');
    expect(html).toContain('<th scope="row">Player A</th><td>85</td><td>70</td><td>90</td>');
    // A value that is missing says so.
    expect(html).toContain(
      `<th scope="row">Player B</th><td>65</td><td>95</td><td>${en.chartNoValue}</td>`,
    );
  });

  test("the language of the page sets the words, and the name may come from aria-labelledby", () => {
    const html = render({ "aria-label": undefined, "aria-labelledby": "title" }, "ar");
    expect(html).toContain('aria-labelledby="title"');
    expect(html).toContain(ar.chartDataTableCaption);
    expect(html).toContain(ar.radarChartHint);
    expect(html).not.toContain(en.radarChartHint);
  });

  test("a series takes its color, or its place in the palette, and `colors` and `palette` change it", () => {
    expect(render()).toContain('fill="#3b82f6"');
    expect(render()).toContain("var(--ok-series-2");
    expect(
      render({
        colors: ["chart-3", "chart-4"],
        data: data.map((d) => ({ ...d, color: undefined })),
      }),
    ).toContain('fill="var(--chart-3)"');
    expect(render({ palette: "ocean" })).toContain("oklch(0.62 0.105 215)");
  });

  test("the grid has one ring for each level, and levels can be written your way", () => {
    expect((render({ levels: 4 }).match(/stroke-linecap="round"/g) ?? []).length).toBe(4);
    const html = renderToStaticMarkup(
      <MessagesProvider lang="en">
        <RadarChart data={data} metrics={metrics} size={400} animate={false} aria-label="x">
          <RadarGrid format={(value) => `${value}%`} />
        </RadarChart>
      </MessagesProvider>,
    );
    expect(html).toContain(">20%<");
    expect(html).toContain(">100%<");
  });

  test("without metrics there is no drawing and no table", () => {
    const html = render({ metrics: [] });
    expect(html).not.toContain("<svg");
    expect(html).not.toContain("<table");
    expect(html).not.toContain('tabindex="0"');
  });
});

describe("RadarChart direction", () => {
  test("the metrics run clockwise in LTR and counterclockwise in RTL: the second is at the right, then the left", () => {
    const ltr = render({ dir: "ltr" });
    const rtl = render({ dir: "rtl" });
    // The axis of the second metric ends at +x in LTR and -x in RTL.
    const axisEnds = (html: string) =>
      [...html.matchAll(/<line[^>]*x2="([-\d.e]+)"/g)].map((match) => Number(match[1]));
    const ltrEnds = axisEnds(ltr);
    const rtlEnds = axisEnds(rtl);
    expect(ltrEnds.length).toBe(3);
    expect(ltrEnds[1]!).toBeGreaterThan(0);
    expect(rtlEnds[1]!).toBeLessThan(0);
    expect(rtlEnds[1]!).toBeCloseTo(-ltrEnds[1]!, 6);
  });

  test("the level numbers sit on the other side of the first spoke in RTL", () => {
    const anchor = (html: string) => html.match(/text-anchor="(\w+)"[^>]*>20</)?.[1];
    expect(anchor(render({ dir: "ltr" }))).toBe("start");
    expect(anchor(render({ dir: "rtl" }))).toBe("end");
  });
});

describe("RadarChart source", () => {
  test("the component and its core use logical classes only", () => {
    for (const file of [
      "registry/okui/components/radar-chart.tsx",
      "registry/okui/lib/radar-chart-core.ts",
    ]) {
      expect(findPhysical(readFileSync(file, "utf8"), file)).toEqual([]);
    }
  });

  test("it names no color of its own: every one is a token with a fallback or a series color", () => {
    const source = readFileSync("registry/okui/components/radar-chart.tsx", "utf8");
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\b(?:rgb|rgba|hsl|oklch)\(/);
  });
});
