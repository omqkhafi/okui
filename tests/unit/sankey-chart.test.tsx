// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  SankeyChart,
  SankeyLink,
  SankeyNode,
  SankeyTooltip,
  type SankeyChartProps,
} from "../../registry/okui/components/sankey-chart";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const data = {
  nodes: [
    { name: "Ads", category: "source" },
    { name: "Organic", category: "source" },
    { name: "Home" },
  ],
  links: [
    { source: 0, target: 2, value: 10 },
    { source: 1, target: 2, value: 6 },
  ],
};

const render = (props: Partial<SankeyChartProps> = {}, locale: "en" | "ar" = "en") =>
  renderToStaticMarkup(
    <MessagesProvider lang={locale}>
      <SankeyChart data={data} aria-label="Visits" animate={false} {...props}>
        <SankeyLink />
        <SankeyNode />
        <SankeyTooltip />
      </SankeyChart>
    </MessagesProvider>,
  );

describe("SankeyChart markup", () => {
  test("it has a summary, a hint and a table of every flow, for a reader who cannot see the drawing", () => {
    const html = render();
    expect(html).toContain('data-slot="sankey-chart"');
    expect(html).toContain("Sankey chart: 3 nodes and 2 flows.");
    expect(html).toContain("<caption>");
    expect(html).toContain('<th scope="col">From</th>');
    expect(html).toContain('<th scope="row">Ads</th><td>Home</td><td>10</td>');
    expect(html).toContain('<th scope="row">Organic</th><td>Home</td><td>6</td>');
  });

  test("the language of the page sets the words and the numbers", () => {
    const html = render({}, "ar");
    expect(html).toContain(ar.sankeyTableSource);
    expect(html).not.toContain(en.sankeyTableSource);
    expect(html).toContain(ar.sankeyChartSummary(3, 2));
  });

  test("the numbers of the table follow the locale", () => {
    const big = { ...data, links: [{ source: 0, target: 2, value: 12345 }] };
    expect(render({ data: big })).toContain("12,345");
  });

  test("the chart is transparent unless a surface is asked for", () => {
    expect(render()).not.toContain("shadow-md");
    expect(render({ surface: true })).toContain("shadow-md");
  });

  test("the aspect ratio is the one given", () => {
    expect(render({ aspectRatio: "16 / 9" })).toContain("aspect-ratio:16 / 9");
  });
});

describe("Sankey source", () => {
  const files = ["registry/okui/components/sankey-chart.tsx", "registry/okui/lib/sankey-core.ts"];

  test("every file has its license line and no physical direction", () => {
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
      expect(findPhysical(source, file)).toEqual([]);
    }
  });

  test("every color but a node's own comes from a theme token, never a literal", () => {
    const literal =
      /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\(|\b(?:white|black)\b|\b(?:zinc|gray|slate|stone|neutral|red|green|emerald|blue|amber)-\d{2,3}\b/;
    for (const file of files) {
      const code = readFileSync(file, "utf8")
        .split("\n")
        .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
        .map((line) => line.replace(/\/\*.*?\*\//g, "").replace(/\s\/\/ .*$/, ""))
        .filter((line) => literal.test(line.replace(/color-mix\(/g, "mix(")));
      expect({ file, code }).toEqual({ file, code: [] });
    }
  });

  test("no sentence is written inline: the words come from the messages", () => {
    const source = readFileSync(files[0]!, "utf8");
    expect(source).not.toMatch(/>\s*(No data|Loading|Sankey chart|Sessions)\s*</);
  });

  test("the messages have the same keys in both languages", () => {
    const keys = (messages: Record<string, unknown>) =>
      Object.keys(messages).filter((key) => key.startsWith("sankey"));
    expect(keys(ar).sort()).toEqual(keys(en).sort());
    expect(keys(en).length).toBeGreaterThan(8);
  });

  test("the words of a node and a flow read well in both languages", () => {
    expect(en.sankeyNodeValue("1", 1)).toBe("1 session");
    expect(en.sankeyNodeValue("2", 2)).toBe("2 sessions");
    expect(en.sankeyLinkTitle("A", "B")).toBe("A → B");
    expect(ar.sankeyLinkTitle("أ", "ب")).toBe("أ ← ب");
  });
});
