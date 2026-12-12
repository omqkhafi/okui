import { BarChart } from "@/components/okui/bar-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const data = [
  { month: "يناير", visits: 3200 },
  { month: "فبراير", visits: 4100 },
  { month: "مارس", visits: 3600 },
  { month: "أبريل", visits: 5200 },
  { month: "مايو", visits: 4800 },
  { month: "يونيو", visits: 6100 },
];

// The chart has no background, border or padding of its own, so in a card it takes the card's, and
// the header and the chart share them.
export default function BarChartInCardExample() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>الزيارات</CardTitle>
        <CardDescription>زيارات الصفحة حسب الشهر.</CardDescription>
      </CardHeader>
      <CardContent>
        <BarChart
          data={data}
          x="month"
          series={[{ key: "visits", label: "الزيارات" }]}
          aria-label="الزيارات حسب الشهر"
          grid={{ dashed: true, fade: true }}
          axes={{ value: false }}
          highlight
        />
      </CardContent>
    </Card>
  );
}
