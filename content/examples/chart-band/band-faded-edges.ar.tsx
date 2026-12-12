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

// The fill and the edges fade out toward the start and the end of the plot, over a fifth of its width each.
export default function BandFadedEdgesExample() {
  return (
    <LineChart data={days} aria-label="الزيارات">
      <Grid />
      <Band
        upperKey="valueUpper"
        lowerKey="valueLower"
        label="النطاق"
        fill="var(--chart-3)"
        fillOpacity={0.2}
        strokeDasharray="4 4"
        strokeOpacity={0.7}
        fadeEdges={{ start: true, end: true }}
        fadeSize={0.2}
      />
      <Line dataKey="value" label="الزيارات" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
