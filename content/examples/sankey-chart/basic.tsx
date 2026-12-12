import { SankeyChart, SankeyLink, SankeyNode, SankeyTooltip } from "@/components/okui/sankey-chart";

const data = {
  nodes: [
    { name: "Ads" },
    { name: "Organic" },
    { name: "Landing" },
    { name: "Product" },
    { name: "Checkout" },
  ],
  links: [
    { source: 0, target: 2, value: 40 },
    { source: 1, target: 2, value: 30 },
    { source: 2, target: 3, value: 50 },
    { source: 3, target: 4, value: 35 },
  ],
};

// The smallest chart: nodes with only a name, every part with its defaults and a wider box. In an RTL page the first column is at the right and the flow runs to the left.
export default function SankeyChartBasicExample() {
  return (
    <SankeyChart
      data={data}
      aspectRatio="16 / 9"
      aria-label="Visitors from ads and organic search to checkout"
    >
      <SankeyLink />
      <SankeyNode />
      <SankeyTooltip />
    </SankeyChart>
  );
}
