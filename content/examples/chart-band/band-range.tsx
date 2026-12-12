// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Band } from "@/components/okui/chart-band";
import { LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 5, 1 + index)),
  low: Math.round(17 + 4 * Math.sin(index / 4) + 2 * Math.sin(index / 1.4)),
  high: Math.round(29 + 5 * Math.sin(index / 4 + 0.4) + 2 * Math.cos(index / 1.6)),
}));

// A band on its own is a range area: the space between the low and the high of each day.
export default function BandRangeExample() {
  return (
    <LineChart data={days} zeroBased={false} aria-label="Daily temperature range">
      <Grid />
      <Band
        upperKey="high"
        lowerKey="low"
        label="Temperature"
        fill="var(--chart-1)"
        fillOpacity={0.3}
        strokeWidth={1.5}
      />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
