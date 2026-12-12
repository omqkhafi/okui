"use client";

import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "Visitors", value: 96000 },
  { label: "Leads", value: 61000 },
  { label: "Qualified", value: 38500 },
  { label: "Proposals", value: 21000 },
  { label: "Closed", value: 9800 },
];

// `formatValue` and `formatPercentage` write the figures your way.
export default function FunnelChartFormattingExample() {
  return (
    <FunnelChart
      data={data}
      formatValue={(value) => `$${value.toLocaleString("en-US")}`}
      formatPercentage={(pct) => `${pct.toFixed(1)}%`}
      aria-label="Pipeline value at each stage"
    />
  );
}
