"use client";

import { ChartTooltip, Legend, XAxis } from "@/components/okui/chart";
import { Background } from "@/components/okui/chart-background";
import { ChartBrush, ChartBrushLayout } from "@/components/okui/chart-brush";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2025, 0, 1 + index)),
  desktop: Math.round(180 + Math.sin(index / 4.2) * 70 + ((index * 9) % 31)),
  mobile: Math.round(120 + Math.cos(index / 3.8) * 55 + ((index * 5) % 23)),
  tablet: Math.round(150 + Math.sin(index / 5.1 + 1) * 48 + ((index * 7) % 19)),
}));

// Three curved lines on a dot background, a legend above them and a brush under them. The strip draws all
// three, and the chart shows the rows within the range it picks.
export default function LineChartTrioBrushExample() {
  return (
    <ChartBrushLayout
      data={days}
      brushStrip={({ brushSelection, onBrushSelectionChange, height }) => (
        <ChartBrush
          data={days}
          dataKey={["desktop", "mobile", "tablet"]}
          height={height}
          selection={brushSelection ?? undefined}
          onSelectionChange={onBrushSelectionChange}
          aria-label="مدى الأيام"
        />
      )}
    >
      {({ xDomain }) => (
        <LineChart
          data={
            xDomain ? days.filter((day) => day.date >= xDomain[0] && day.date <= xDomain[1]) : days
          }
          palette="default"
          aria-label="الزيارات حسب الجهاز"
        >
          <Background pattern="dots" opacity={0.85} />
          <Line dataKey="desktop" label="المكتبي" curve="catmullRom" fadeEdges />
          <Line dataKey="mobile" label="الجوال" curve="catmullRom" fadeEdges />
          <Line dataKey="tablet" label="اللوحي" curve="catmullRom" fadeEdges />
          <XAxis />
          <ChartTooltip />
          <Legend position="top" />
        </LineChart>
      )}
    </ChartBrushLayout>
  );
}
