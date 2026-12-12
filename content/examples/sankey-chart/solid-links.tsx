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

// `stroke` draws every flow in one color, and `getLinkColor` colors each by its value or its source. `useGradient={false}` keeps the color of the node a flow leaves.
export default function SankeyChartSolidLinksExample() {
  return (
    <SankeyChart data={data} aspectRatio="16 / 9" aria-label="Where a budget goes">
      <SankeyLink
        strokeOpacity={0.6}
        getLinkColor={(link, index) =>
          index % 2 === 0 ? "var(--ok-series-1, currentColor)" : "var(--ok-series-3, currentColor)"
        }
      />
      <SankeyNode fill="var(--foreground)" />
      <SankeyTooltip />
    </SankeyChart>
  );
}
