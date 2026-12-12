import { PatternPreset } from "@/components/okui/chart-patterns";
import { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip } from "@/components/okui/sankey-chart";

const presets = ["diagonal-up", "dots", "diagonal-down", "grid"] as const;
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

// `patterns` puts pattern definitions in the chart and `getLinkPattern` returns the id of the one a flow is stroked with, so flows are told apart without color.
export default function SankeyChartPatternsExample() {
  return (
    <SankeyChart data={data} aspectRatio="16 / 9" aria-label="Where a budget goes">
      <SankeyLink
        strokeOpacity={0.9}
        patterns={presets.map((preset) => (
          <PatternPreset key={preset} id={`sankey-${preset}`} preset={preset} />
        ))}
        getLinkPattern={(link, index) => `sankey-${presets[index % presets.length]}`}
      />
      <SankeyNode />
      <SankeyTooltip />
    </SankeyChart>
  );
}
