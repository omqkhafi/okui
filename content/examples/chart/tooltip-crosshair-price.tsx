// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { ChartCrosshair } from "@/components/okui/chart-crosshair";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  price:
    Math.round((412 + 14 * Math.sin(index / 3) + 6 * Math.sin(index / 1.4) + index) * 100) / 100,
}));

// The price is read on an axis at the end edge, so the pill sits there too.
export default function TooltipCrosshairPriceExample() {
  return (
    <LineChart data={days} aria-label="Share price" zeroBased={false} margin={{ end: 24 }}>
      <Grid yAxisId="end" />
      <Line dataKey="price" label="Price" yAxisId="end" />
      <YAxis yAxisId="end" />
      <XAxis />
      <ChartCrosshair
        yAxisId="end"
        rollDigits
        prefix="$"
        format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
      />
      <ChartTooltip showCrosshair={false} />
    </LineChart>
  );
}
