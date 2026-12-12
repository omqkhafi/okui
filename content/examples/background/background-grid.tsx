// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { Background } from "@/components/okui/chart-background";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

// `scale={2}` doubles the size of each square.
export default function BackgroundGridExample() {
  return (
    <LineChart data={days} aria-label="Traffic">
      <Background pattern="grid" scale={2} />
      <Line dataKey="visits" label="Visits" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
