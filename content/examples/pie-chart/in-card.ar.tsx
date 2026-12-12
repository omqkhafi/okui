import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendValue,
} from "@/components/okui/chart-legend";
import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";
import { pieLegendItems } from "@/lib/okui/pie-chart-core";

const data = [
  { label: "الحاسوب", value: 3200 },
  { label: "الجوال", value: 2100 },
  { label: "اللوحي", value: 1400 },
  { label: "أخرى", value: 900 },
];

// Without a `size` the chart takes the width of its box and stays square, so it fits a card at any width. It has
// no background, border or padding of its own, so in a card it takes the card's.
export default function PieChartInCardExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>الزيارات</CardTitle>
        <CardDescription>الزيارات حسب الجهاز هذا الشهر.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <div className="w-full max-w-[220px]">
          <PieChart
            data={data}
            innerRadius={64}
            padAngle={0.02}
            cornerRadius={4}
            aria-label="الزيارات حسب الجهاز"
          >
            {data.map((item, index) => (
              <PieSlice index={index} key={item.label} />
            ))}
            <PieCenter defaultLabel="الزيارات" />
          </PieChart>
        </div>
        <ChartLegend items={pieLegendItems(data)} className="w-full">
          <ChartLegendItem className="flex items-center gap-3">
            <ChartLegendMarker />
            <ChartLegendLabel className="flex-1 text-sm" />
            <ChartLegendValue />
          </ChartLegendItem>
        </ChartLegend>
      </CardContent>
    </Card>
  );
}
