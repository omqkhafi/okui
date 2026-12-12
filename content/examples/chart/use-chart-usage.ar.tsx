// SPDX-License-Identifier: Apache-2.0
import {
  ChartAnchor,
  ChartPortal,
  ChartTooltip,
  Grid,
  XAxis,
  YAxis,
  useChart,
} from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

// A part of your own: it reads the data and the scales from the chart and draws the average.
function AverageLine({ dataKey }: { dataKey: string }) {
  const { data, yScales, innerWidth, margin, box, formatValue, ready } = useChart();
  if (!ready) return null;
  const average = data.reduce((sum, row) => sum + Number(row[dataKey]), 0) / data.length;
  const y = yScales["start"]!(average);
  return (
    <>
      <ChartPortal slot="overlay">
        <line
          aria-hidden="true"
          x1={0}
          x2={innerWidth}
          y1={y}
          y2={y}
          stroke="var(--muted-foreground)"
          strokeDasharray="4 4"
        />
      </ChartPortal>
      <ChartPortal slot="html">
        <ChartAnchor inline={margin.start + innerWidth} top={box.y + y - 18} align="end">
          <span className="text-xs whitespace-nowrap text-muted-foreground">
            المتوسط <bdi dir="ltr">{formatValue(Math.round(average))}</bdi>
          </span>
        </ChartAnchor>
      </ChartPortal>
    </>
  );
}

export default function UseChartUsageExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <AverageLine dataKey="visits" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
