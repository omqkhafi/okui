// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { FunnelChart, type FunnelChartProps } from "../../registry/okui/components/funnel-chart";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const data = [
  { label: "Visitors", value: 12400, displayValue: "12.4k" },
  { label: "Leads", value: 6800 },
  { label: "Closed", value: 620 },
];

const render = (props: Partial<FunnelChartProps> = {}, locale: "en" | "ar" = "en") =>
  renderToStaticMarkup(
    <MessagesProvider lang={locale}>
      <FunnelChart data={data} aria-label="Sales" {...(props as object)} />
    </MessagesProvider>,
  );

describe("FunnelChart markup", () => {
  test("it has a summary, a hint and a table with the value and share of every stage", () => {
    const html = render();
    expect(html).toContain('data-slot="funnel-chart"');
    expect(html).toContain("Funnel chart with 3 stages.");
    expect(html).toContain("<caption>");
    expect(html).toContain('<th scope="col">Stage</th>');
    expect(html).toContain('<th scope="row">Visitors</th><td>12.4k</td><td>100%</td>');
    expect(html).toContain('<th scope="row">Leads</th><td>6,800</td><td>55%</td>');
    expect(html).toContain('<th scope="row">Closed</th><td>620</td><td>5%</td>');
  });

  test("it is one named tab stop", () => {
    const html = render();
    expect(html).toContain('role="group"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('aria-label="Sales"');
  });

  test("the language of the page sets the words", () => {
    const html = render({}, "ar");
    expect(html).toContain(ar.funnelChartStage);
    expect(html).not.toContain(en.funnelChartStage);
    expect(html).toContain(ar.funnelChartSummary(3));
  });

  test("your own formatters write the table", () => {
    const html = render({
      formatValue: (value) => `$${value}`,
      formatPercentage: (pct) => `${pct.toFixed(1)}%`,
    });
    expect(html).toContain("<td>$6800</td><td>54.8%</td>");
  });

  test("the box takes the ratio of its orientation, or your own", () => {
    expect(render()).toContain("aspect-ratio:2.2 / 1");
    expect(render({ orientation: "vertical" })).toContain("aspect-ratio:1 / 1.8");
    expect(render({ style: { aspectRatio: "2 / 1" } })).toContain("aspect-ratio:2 / 1");
  });

  test("the chart is transparent unless a surface is asked for", () => {
    expect(render()).not.toContain("bg-(--ok-surface-raised)");
    expect(render({ surface: true })).toContain("bg-(--ok-surface-raised)");
  });

  test("no data says so, and draws no table", () => {
    const html = render({ data: [] });
    expect(html).toContain(en.chartNoData);
    expect(html).not.toContain("<table");
  });
});

describe("Funnel source", () => {
  const files = [
    "registry/okui/components/funnel-chart.tsx",
    "registry/okui/lib/funnel-chart-core.ts",
  ];

  test("every file has its license line and no physical direction", () => {
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
      expect(findPhysical(source, file)).toEqual([]);
    }
  });

  test("no color is a literal", () => {
    const literal = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklab|oklch)\(/;
    for (const file of files) {
      expect(literal.test(readFileSync(file, "utf8"))).toBe(false);
    }
  });

  test("the messages have the same keys in both languages", () => {
    const keys = (messages: Record<string, unknown>) =>
      Object.keys(messages).filter((key) => key.startsWith("funnel"));
    expect(keys(ar).sort()).toEqual(keys(en).sort());
    expect(keys(en)).toHaveLength(6);
  });

  test("the count of stages takes the right form", () => {
    expect(en.funnelChartSummary(1)).toBe("Funnel chart with 1 stage.");
    expect(ar.funnelChartSummary(2)).toContain("مرحلتان");
    expect(ar.funnelChartSummary(5)).toContain("5 مراحل");
    expect(ar.funnelChartSummary(12)).toContain("12 مرحلة");
  });
});
