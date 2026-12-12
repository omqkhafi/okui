"use client";

import * as React from "react";

import { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip } from "@/components/okui/sankey-chart";

const data = {
  nodes: [
    { name: "الميزانية" },
    { name: "الرواتب" },
    { name: "التسويق" },
    { name: "البنية التحتية" },
    { name: "الهندسة" },
    { name: "الدعم" },
    { name: "المبيعات" },
    { name: "الإعلانات" },
    { name: "الفعاليات" },
    { name: "الخوادم" },
    { name: "الأدوات" },
  ],
  links: [
    { source: 0, target: 1, value: 500 },
    { source: 0, target: 2, value: 200 },
    { source: 0, target: 3, value: 120 },
    { source: 1, target: 4, value: 260 },
    { source: 1, target: 5, value: 110 },
    { source: 1, target: 6, value: 130 },
    { source: 2, target: 7, value: 140 },
    { source: 2, target: 8, value: 60 },
    { source: 3, target: 9, value: 90 },
    { source: 3, target: 10, value: 30 },
  ],
};

// يتيح `hoveredNodeIndex` و`onNodeHoverChange` التحكم في العقدة المضيئة من مكان آخر في الصفحة، كقائمة.
export default function SankeyChartControlledExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <SankeyChart
        data={data}
        aspectRatio="16 / 9"
        hoveredNodeIndex={hovered}
        onNodeHoverChange={setHovered}
        aria-label="أين تذهب الميزانية"
      >
        <SankeyLink />
        <SankeyNode />
        <SankeyTooltip />
      </SankeyChart>
      <ul className="flex flex-wrap justify-center gap-2 text-sm">
        {data.nodes.map((node, index) => (
          <li key={node.name}>
            <button
              type="button"
              className="rounded-(--ok-radius-control) px-2 py-1 text-muted-foreground hover:text-foreground"
              onPointerEnter={() => setHovered(index)}
              onPointerLeave={() => setHovered(null)}
              onFocus={() => setHovered(index)}
              onBlur={() => setHovered(null)}
            >
              {node.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
