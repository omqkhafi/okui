// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  RadialAxis,
  RadialBar,
  RadialCenter,
  RadialChart,
  RadialLegend,
} from "../../registry/okui/components/radial-chart";
import {
  Ring,
  RingCenter,
  RingChart,
  RingGrid,
  RingLabels,
  type RingData,
} from "../../registry/okui/components/ring-chart";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const months = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
];
const series = [
  { dataKey: "desktop", label: "Desktop" },
  { dataKey: "mobile", label: "Mobile" },
];

const radial = (props: Record<string, unknown> = {}, locale: "en" | "ar" = "en") =>
  renderToStaticMarkup(
    <MessagesProvider lang={locale}>
      <RadialChart
        angleType="band"
        data={months}
        xDataKey="month"
        series={series}
        maxValue="stacked"
        aria-label="Visits"
        {...props}
      >
        <RadialBar />
        <RadialAxis />
        <RadialCenter />
        <RadialLegend />
      </RadialChart>
    </MessagesProvider>,
  );

const rings: RingData[] = [
  { label: "Email", value: 42, maxValue: 100, color: "chart-1" },
  { label: "Social", value: 28, maxValue: 100, color: "chart-2" },
  { label: "Direct", value: 18, maxValue: 100 },
];

const ring = (props: Record<string, unknown> = {}, locale: "en" | "ar" = "en") =>
  renderToStaticMarkup(
    <MessagesProvider lang={locale}>
      <RingChart data={rings} size={280} aria-label="Channels" {...props}>
        <RingGrid />
        {rings.map((item, index) => (
          <Ring index={index} key={item.label} animate={false} />
        ))}
        <RingLabels />
        <RingCenter defaultLabel="Channels" />
      </RingChart>
    </MessagesProvider>,
  );

describe("RadialChart markup", () => {
  test("it is one named tab stop with a hidden drawing, a summary, a hint and a live region", () => {
    const html = radial();
    expect(html).toContain('data-slot="radial-chart"');
    expect(html).toContain('role="group"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('aria-label="Visits"');
    expect(html).toContain('aria-roledescription="chart"');
    expect(html).toContain("Radial chart: 2 series, 3 points, from Jan to Mar.");
    expect(html).toContain('aria-live="polite"');
  });

  test("every value is in a table with a column for each series, and a total", () => {
    const html = radial();
    expect(html).toContain("<caption>");
    expect(html).toContain('<th scope="col">Desktop</th>');
    expect(html).toContain('<th scope="col">Mobile</th>');
    expect([...html.matchAll(/<tbody>[\s\S]*?<\/tbody>/g)][0]![0].match(/<tr>/g)).toHaveLength(3);
    expect(html).toContain("305");
  });

  test("the legend names each series and gives its total", () => {
    const html = radial();
    expect(html).toContain('data-slot="radial-legend"');
    expect(html).toContain("Desktop");
    expect(html).toContain("728");
    expect(html).toContain("400");
  });

  test("it is transparent unless it is given a surface", () => {
    expect(radial()).not.toContain("bg-(--ok-surface-raised)");
    expect(radial({ surface: true })).toContain("bg-(--ok-surface-raised)");
  });

  test("an Arabic page gets Arabic strings, and dir sets the direction", () => {
    const html = radial({ dir: "rtl" }, "ar");
    expect(html).toContain('dir="rtl"');
    expect(html).toContain(ar.radialChartName);
  });
});

describe("RingChart markup", () => {
  test("it is one named tab stop with a hidden drawing, a summary and a live region", () => {
    const html = ring();
    expect(html).toContain('role="group"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('aria-label="Channels"');
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(html).toContain(en.ringChartSummary(3));
    expect(html).toContain('aria-live="polite"');
  });

  test("each ring is a row of the table with its value, maximum and progress", () => {
    const html = ring();
    expect(html).toContain('<th scope="col">Value</th>');
    expect(html).toContain('<th scope="col">Maximum</th>');
    expect(html).toContain('<th scope="col">Progress</th>');
    expect([...html.matchAll(/<tbody>[\s\S]*?<\/tbody>/g)][0]![0].match(/<tr>/g)).toHaveLength(3);
  });

  test("a ring without a color takes its place in the palette, and a given one is used", () => {
    const html = ring();
    expect(html).toContain('fill="var(--chart-1)"');
    expect(html).toContain("--ok-series-3");
  });

  test("in a right-to-left page the arcs run the other way round", () => {
    const arcs = (html: string) =>
      [...html.matchAll(/<path d="(M[^"]+)"/g)].map((m) => m[1]).filter((d) => d!.includes("A"));
    const ltr = arcs(ring({ dir: "ltr" }));
    const rtl = arcs(ring({ dir: "rtl" }));
    expect(ltr.length).toBeGreaterThan(0);
    expect(rtl).not.toEqual(ltr);
  });
});

describe("messages", () => {
  test("Arabic has every string of the round charts, and the plural reads", () => {
    for (const key of Object.keys(en).filter((k) => /^(radial|ring)Chart/.test(k))) {
      expect(key in ar).toBe(true);
    }
    expect(en.ringChartSummary(1)).not.toEqual(en.ringChartSummary(3));
    expect(ar.ringChartSummary(2)).not.toEqual(ar.ringChartSummary(3));
  });
});

describe("source", () => {
  const files = [
    "registry/okui/components/radial-chart.tsx",
    "registry/okui/components/ring-chart.tsx",
    "registry/okui/components/polar-stat.tsx",
    "registry/okui/lib/polar-core.tsx",
    "registry/okui/lib/radial-chart-core.ts",
  ];

  test("every file has its license line and no physical direction", () => {
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
      expect(findPhysical(source, file)).toEqual([]);
    }
  });
});
