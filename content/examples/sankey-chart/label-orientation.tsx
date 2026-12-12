import { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip } from "@/components/okui/sankey-chart";

const data = {
  nodes: [
    { name: "Organic Search", category: "source" },
    { name: "Homepage", category: "landing" },
    { name: "Converted", category: "outcome" },
  ],
  links: [
    { source: 0, target: 1, value: 100 },
    { source: 1, target: 2, value: 80 },
  ],
};

// `labelOrientation="vertical"` turns the labels a quarter round, along the edge of the node. Give the sides more room with `margin`, so a turned label is not cut off. The margin is in logical sides: `start` and `end`.
export default function SankeyChartLabelOrientationExample() {
  return (
    <SankeyChart
      data={data}
      margin={{ top: 40, end: 80, bottom: 40, start: 80 }}
      aria-label="Flow from a source to a page to a conversion"
    >
      <SankeyLink />
      <SankeyNode labelOrientation="vertical" />
      <SankeyTooltip />
    </SankeyChart>
  );
}
