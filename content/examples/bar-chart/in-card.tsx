import { BarChart } from "@/components/okui/bar-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const data = [
  { month: "Jan", visits: 3200 },
  { month: "Feb", visits: 4100 },
  { month: "Mar", visits: 3600 },
  { month: "Apr", visits: 5200 },
  { month: "May", visits: 4800 },
  { month: "Jun", visits: 6100 },
];

// The chart has no background, border or padding of its own, so in a card it takes the card's, and
// the header and the chart share them.
export default function BarChartInCardExample() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Visits</CardTitle>
        <CardDescription>Page visits by month.</CardDescription>
      </CardHeader>
      <CardContent>
        <BarChart
          data={data}
          x="month"
          series={[{ key: "visits", label: "Visits" }]}
          aria-label="Visits by month"
          grid={{ dashed: true, fade: true }}
          axes={{ value: false }}
          highlight
        />
      </CardContent>
    </Card>
  );
}
