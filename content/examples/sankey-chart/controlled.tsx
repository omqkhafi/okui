"use client";

import * as React from "react";

import { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip } from "@/components/okui/sankey-chart";

const data = {
  nodes: [
    { name: "Budget" },
    { name: "Salaries" },
    { name: "Marketing" },
    { name: "Infrastructure" },
    { name: "Engineering" },
    { name: "Support" },
    { name: "Sales" },
    { name: "Ads" },
    { name: "Events" },
    { name: "Servers" },
    { name: "Tools" },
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

// `hoveredNodeIndex` and `onNodeHoverChange` let you drive the lit node from elsewhere on the page, such as a list.
export default function SankeyChartControlledExample() {
  const [hovered, setHovered] = React.useState<number | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <SankeyChart
        data={data}
        aspectRatio="16 / 9"
        hoveredNodeIndex={hovered}
        onNodeHoverChange={setHovered}
        aria-label="Where a budget goes"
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
