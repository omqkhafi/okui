// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

// Lines end sharply by default. `fadeEdges` fades them out toward both ends.
export default function GridFadeExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid fadeEdges />
      <Line dataKey="visits" label="الزيارات" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
