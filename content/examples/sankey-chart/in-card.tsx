import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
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

// The chart has no background, border or padding of its own, so in a card it takes the card's.
export default function SankeyChartInCardExample() {
  return (
    <Card className="w-full max-w-3xl">
      <CardHeader>
        <CardTitle>Budget</CardTitle>
        <CardDescription>Where the money goes, by team and by line.</CardDescription>
      </CardHeader>
      <CardContent>
        <SankeyChart data={data} aspectRatio="16 / 9" aria-label="Where a budget goes">
          <SankeyLink />
          <SankeyNode />
          <SankeyTooltip />
        </SankeyChart>
      </CardContent>
    </Card>
  );
}
