// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Band, withBollingerBands } from "@/components/okui/chart-band";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 60 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  price: Math.round(120 + index * 0.6 + 14 * Math.sin(index / 6) + 6 * Math.sin(index / 1.8)),
}));

// Adds priceUpper, priceLower and priceMiddle to each row. The first nine rows have none.
const rows = withBollingerBands(days, "price", { period: 10, multiplier: 2 });

// A second band with one key for both edges draws the moving average as a dashed line.
export default function BandBollingerExample() {
  return (
    <LineChart data={rows} zeroBased={false} aria-label="Price with Bollinger bands">
      <Grid />
      <Band
        upperKey="priceUpper"
        lowerKey="priceLower"
        label="Bollinger"
        fill="var(--chart-1)"
        fillOpacity={0.12}
        strokeOpacity={0.5}
      />
      <Band
        upperKey="priceMiddle"
        lowerKey="priceMiddle"
        label="Moving average"
        fill="var(--chart-1)"
        fillOpacity={0}
        stroke="var(--chart-1)"
        strokeDasharray="4 4"
        strokeOpacity={0.8}
        lowerStroke={false}
      />
      <Line dataKey="price" label="Price" />
      <XAxis />
      <YAxis />
      <ChartTooltip />
    </LineChart>
  );
}
