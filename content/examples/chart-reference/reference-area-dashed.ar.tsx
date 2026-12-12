// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ReferenceArea } from "@/components/okui/chart-reference";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(190 + 38 * Math.sin(index / 3.4) + 16 * Math.sin(index / 1.3)),
}));

// A band between two values with dashed edges, and a small arrow on each edge that points into it.
export default function ReferenceAreaDashedExample() {
  return (
    <LineChart data={days} zeroBased={false} aria-label="الزيارات">
      <Grid />
      <ReferenceArea y1={160} y2={220} strokeStyle="dashed" showMarkers />
      <Line dataKey="visits" label="الزيارات" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
