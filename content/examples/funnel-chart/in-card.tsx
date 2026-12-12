import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "Visitors", value: 12400, displayValue: "12.4k" },
  { label: "Leads", value: 6800, displayValue: "6.8k" },
  { label: "Qualified", value: 3200, displayValue: "3.2k" },
  { label: "Proposals", value: 1500, displayValue: "1.5k" },
  { label: "Closed", value: 620, displayValue: "620" },
];

// The funnel has no background, border or padding of its own, so in a card it takes the card's.
export default function FunnelChartInCardExample() {
  return (
    <Card className="w-full max-w-3xl">
      <CardHeader>
        <CardTitle>Sales pipeline</CardTitle>
        <CardDescription>From the first visit to a closed deal.</CardDescription>
      </CardHeader>
      <CardContent>
        <FunnelChart data={data} aria-label="Sales pipeline from visitors to closed deals" />
      </CardContent>
    </Card>
  );
}
