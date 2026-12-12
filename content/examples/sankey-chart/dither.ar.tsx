"use client";

import { DitherPattern } from "@/components/okui/chart-dither";
import { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip } from "@/components/okui/sankey-chart";

const data = {
  nodes: [
    { name: "بحث", category: "source" },
    { name: "اجتماعي", category: "source" },
    { name: "إعلانات", category: "source" },
    { name: "مباشر", category: "source" },
    { name: "المدونة", category: "landing" },
    { name: "الأسعار", category: "landing" },
    { name: "تحوّل", category: "outcome" },
    { name: "المنتج", category: "landing" },
    { name: "غادر", category: "outcome" },
  ],
  links: [
    { source: 0, target: 4, value: 4200 },
    { source: 0, target: 5, value: 1500 },
    { source: 1, target: 4, value: 2800 },
    { source: 1, target: 7, value: 600 },
    { source: 2, target: 5, value: 3100 },
    { source: 2, target: 7, value: 2200 },
    { source: 3, target: 5, value: 1800 },
    { source: 3, target: 7, value: 1100 },
    { source: 4, target: 6, value: 3500 },
    { source: 4, target: 8, value: 3500 },
    { source: 5, target: 6, value: 4200 },
    { source: 5, target: 8, value: 2200 },
    { source: 7, target: 6, value: 2500 },
    { source: 7, target: 8, value: 1400 },
  ],
};

// The five series colors, in the order the nodes take them.
const colors = [1, 2, 3, 4, 5].map((n) => `var(--ok-series-${n}, var(--chart-${n}))`);

// كل تدفق منقَّط بلون العقدة التي يغادرها: يصنع `DitherPattern` واحد نمطًا لكل لون، ويختار `getLinkPattern` النمط حسب المصدر.
export default function SankeyChartDitherExample() {
  return (
    <SankeyChart
      data={data}
      aspectRatio="16 / 9"
      margin={{ top: 20, end: 56, bottom: 40, start: 56 }}
      nodePadding={24}
      nodeWidth={16}
      aria-label="الجلسات من المصادر إلى الصفحات إلى النتائج"
    >
      <SankeyLink
        // Once laid out, `link.source` is the node itself.
        getLinkPattern={(link) =>
          `sankey-chart-dither-${(link.source as { index: number }).index % colors.length}`
        }
        patterns={<DitherPattern colors={colors} from={0.4} id="sankey-chart-dither" kind="flat" />}
        strokeOpacity={1}
      />
      <SankeyNode lineCap={4} labelOrientation="vertical" />
      <SankeyTooltip />
    </SankeyChart>
  );
}
