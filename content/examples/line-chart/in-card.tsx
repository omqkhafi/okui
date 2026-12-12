import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

// The chart has no box of its own, so it sits inside a card you already have.
export default function LineChartInCardExample() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Weekly traffic</CardTitle>
        <CardDescription>Visits over thirty days.</CardDescription>
      </CardHeader>
      <CardContent>
        <LineChart data={days} aria-label="Traffic">
          <Grid />
          <Line dataKey="visits" label="Visits" />
          <XAxis />
          <YAxis />
          <ChartTooltip />
        </LineChart>
      </CardContent>
    </Card>
  );
}
