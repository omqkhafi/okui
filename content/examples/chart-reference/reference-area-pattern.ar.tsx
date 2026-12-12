// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ReferenceArea } from "@/components/okui/chart-reference";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(190 + 38 * Math.sin(index / 3.4) + 16 * Math.sin(index / 1.3)),
}));

// Diagonal stripes in place of the plain fill, and the y axis labels inside the band take a color.
export default function ReferenceAreaPatternExample() {
  return (
    <LineChart data={days} zeroBased={false} aria-label="الزيارات">
      <Grid />
      <ReferenceArea
        y1={160}
        y2={200}
        pattern="diagonal-up"
        patternColor="color-mix(in oklab, var(--color-emerald-500) 30%, transparent)"
        patternScale={0.75}
        patternStrokeWidth={1.5}
        stroke="color-mix(in oklab, var(--color-emerald-500) 50%, transparent)"
        axisLabelColor="var(--color-emerald-600)"
      />
      <Line dataKey="visits" label="الزيارات" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
