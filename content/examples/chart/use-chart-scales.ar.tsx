// SPDX-License-Identifier: Apache-2.0
import type { ScaleTime } from "d3-scale";

import {
  ChartPortal,
  ChartTooltip,
  Grid,
  XAxis,
  YAxis,
  useChart,
  useChartExtent,
} from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

// A mark at a date and a value: the scales turn both into pixels of the plot.
function Target({ date, value, label }: { date: Date; value: number; label: string }) {
  const { xScale, yScales, ready } = useChart();
  // The axis reaches the value, even when it is above the data.
  useChartExtent({ low: value, high: value });
  if (!ready || !xScale) return null;
  const x = (xScale as ScaleTime<number, number>)(date);
  const y = yScales["start"]!(value);
  return (
    <ChartPortal slot="overlay">
      <g aria-hidden="true">
        <circle
          cx={x}
          cy={y}
          r={5}
          fill="var(--chart-2)"
          stroke="var(--background)"
          strokeWidth={2}
        />
        <text x={x} y={y - 10} textAnchor="middle" className="fill-foreground text-xs">
          {label}
        </text>
      </g>
    </ChartPortal>
  );
}

export default function UseChartScalesExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <Target date={new Date(Date.UTC(2026, 0, 22))} value={2100} label="الهدف" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
