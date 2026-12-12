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

// `nodeContent` and `linkContent` write the panel yourself, and `formatValue` writes a figure. The panel keeps its place, its flip at the edge and its motion.
export default function SankeyChartTooltipExample() {
  return (
    <SankeyChart data={data} aspectRatio="16 / 9" aria-label="Where a budget goes">
      <SankeyLink />
      <SankeyNode formatValue={(value) => `$${value}k`} />
      <SankeyTooltip
        formatValue={(value) => `$${value}k`}
        nodeContent={({ node }) => (
          <div className="px-3.5 py-3 text-sm">
            <p className="font-medium">{node.name}</p>
            <p className="text-muted-foreground">
              {node.sourceLinks?.length ?? 0} out, {node.targetLinks?.length ?? 0} in
            </p>
          </div>
        )}
      />
    </SankeyChart>
  );
}
