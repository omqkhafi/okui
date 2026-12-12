"use client";

import { PatternPreset } from "@/components/okui/chart-patterns";
import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "Visitors", value: 12400, displayValue: "12.4k" },
  { label: "Leads", value: 6800, displayValue: "6.8k" },
  { label: "Qualified", value: 3200, displayValue: "3.2k" },
  { label: "Proposals", value: 1500, displayValue: "1.5k" },
  { label: "Closed", value: 620, displayValue: "620" },
];

// Diagonal lines on the innermost ring through `renderPattern`; the outer rings stay solid.
export default function FunnelChartPatternExample() {
  return (
    <FunnelChart
      color="var(--chart-3)"
      data={data}
      layers={3}
      renderPattern={(id, color) => (
        <PatternPreset
          color="rgba(255,255,255,0.35)"
          id={id}
          preset="diagonal-up"
          scale={1.5}
          tileBackground={color}
        />
      )}
      aria-label="Sales pipeline from visitors to closed deals"
    />
  );
}
