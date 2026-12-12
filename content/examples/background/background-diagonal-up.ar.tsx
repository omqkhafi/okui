// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { Background } from "@/components/okui/chart-background";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

// The default: diagonal lines in the border color, fading out at the four edges.
export default function BackgroundDiagonalUpExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Background />
      <Line dataKey="visits" label="الزيارات" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
