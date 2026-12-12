// SPDX-License-Identifier: Apache-2.0
import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { ChartCallout, type ChartCalloutProps } from "@/components/okui/chart-annotations";

const data = [21, 24, 28, 27, 33, 36, 41, 48, 45, 52, 57, 61].map((deployments, month) => ({
  date: new Date(Date.UTC(2025, month, 1)),
  deployments,
}));

const variants: (Partial<ChartCalloutProps> & { name: string })[] = [
  { name: "علامة مربعة", marker: "square" },
  { name: "علامة دائرية", marker: "circle", shelf: 16 },
  { name: "علامة معين", marker: "diamond", filled: true, direction: "up" },
  { name: "بلا علامة", marker: "none", direction: "down-end" },
];

export default function ChartCalloutMarkersExample() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2">
      {variants.map(({ name, ...props }) => (
        <AreaChart
          key={name}
          data={data}
          margin={{ top: 48 }}
          formatValue={(value) => `${value} مليون`}
          aria-label={name}
        >
          <Area dataKey="deployments" label="عمليات النشر" />
          <ChartCallout
            {...props}
            x={new Date(Date.UTC(2025, 7, 1))}
            dataKey="deployments"
            label="أغسطس 2025 · 48 مليون"
          />
          <XAxis />
          <ChartTooltip />
        </AreaChart>
      ))}
    </div>
  );
}
