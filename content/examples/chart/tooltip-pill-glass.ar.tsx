// SPDX-License-Identifier: Apache-2.0
import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
}));

// A glass pill bends what is behind it, so this chart has a textured backdrop and no grid.
export default function TooltipPillGlassExample() {
  return (
    <div
      className="w-full"
      style={{
        backgroundImage:
          "radial-gradient(circle, color-mix(in oklab, var(--foreground) 16%, transparent) 1px, transparent 1.6px), " +
          "linear-gradient(135deg, color-mix(in oklab, var(--chart-1) 12%, transparent), transparent 45%, transparent 55%, color-mix(in oklab, var(--chart-2) 12%, transparent))",
        backgroundSize: "12px 12px, 100% 100%",
      }}
    >
      <LineChart data={days} aria-label="حركة الزيارات">
        <Line dataKey="users" label="المستخدمون" color="var(--chart-line-primary)" />
        <XAxis />
        <ChartTooltip showDatePill datePillVariant="glass" datePillVelocity />
      </LineChart>
    </div>
  );
}
