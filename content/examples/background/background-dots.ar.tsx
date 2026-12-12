// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { Background } from "@/components/okui/chart-background";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

// A dot grid. The dots are small, so they take the stronger border color.
export default function BackgroundDotsExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Background pattern="dots" color="var(--border-strong)" opacity={0.85} />
      <Line dataKey="visits" label="الزيارات" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
