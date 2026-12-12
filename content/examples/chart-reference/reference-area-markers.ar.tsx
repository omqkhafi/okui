// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ReferenceArea } from "@/components/okui/chart-reference";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(190 + 38 * Math.sin(index / 3.4) + 16 * Math.sin(index / 1.3)),
}));

// The edges and their arrows in one color of your choice.
export default function ReferenceAreaMarkersExample() {
  return (
    <LineChart data={days} zeroBased={false} aria-label="الزيارات">
      <Grid />
      <ReferenceArea
        y1={160}
        y2={220}
        stroke="var(--chart-1)"
        strokeStyle="dashed"
        showMarkers
        markerColor="var(--chart-1)"
      />
      <Line dataKey="visits" label="الزيارات" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
