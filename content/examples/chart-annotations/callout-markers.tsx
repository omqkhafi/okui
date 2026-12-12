// SPDX-License-Identifier: Apache-2.0
import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { ChartCallout, type ChartCalloutProps } from "@/components/okui/chart-annotations";

const data = [21, 24, 28, 27, 33, 36, 41, 48, 45, 52, 57, 61].map((deployments, month) => ({
  date: new Date(Date.UTC(2025, month, 1)),
  deployments,
}));

const variants: (Partial<ChartCalloutProps> & { name: string })[] = [
  { name: "Square marker", marker: "square" },
  { name: "Circle marker", marker: "circle", shelf: 16 },
  { name: "Diamond marker", marker: "diamond", filled: true, direction: "up" },
  { name: "No marker", marker: "none", direction: "down-end" },
];

export default function ChartCalloutMarkersExample() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2">
      {variants.map(({ name, ...props }) => (
        <AreaChart
          key={name}
          data={data}
          margin={{ top: 48 }}
          formatValue={(value) => `${value}M`}
          aria-label={name}
        >
          <Area dataKey="deployments" label="Deployments" />
          <ChartCallout
            {...props}
            x={new Date(Date.UTC(2025, 7, 1))}
            dataKey="deployments"
            label="Aug 2025 · 48M"
          />
          <XAxis />
          <ChartTooltip />
        </AreaChart>
      ))}
    </div>
  );
}
