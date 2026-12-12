// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Band } from "@/components/okui/chart-band";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => {
  const value = Math.round(140 + index * 2 + 12 * Math.sin(index / 2.6));
  return {
    date: new Date(Date.UTC(2026, 0, 1 + index)),
    value,
    valueUpper: Math.round(value + 17 + 4 * Math.sin(index / 1.7)),
    valueLower: Math.round(value - 17 - 4 * Math.cos(index / 1.9)),
  };
});

// The band goes before the line, so the line is drawn over it.
export default function BandOverviewExample() {
  return (
    <LineChart data={days} aria-label="الزيارات">
      <Grid />
      <Band upperKey="valueUpper" lowerKey="valueLower" label="النطاق" />
      <Line dataKey="value" label="الزيارات" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
