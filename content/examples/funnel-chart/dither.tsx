"use client";

import { DitherPattern } from "@/components/okui/chart-dither";
import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "Awareness", value: 4100, color: "var(--chart-1)" },
  { label: "Interest", value: 2957, color: "var(--chart-2)" },
  { label: "Consideration", value: 1084, color: "var(--chart-3)" },
  { label: "Intent", value: 1038, color: "var(--chart-4)" },
  { label: "Purchase", value: 320, color: "var(--chart-5)" },
];

// A flat dither tone on the core ring of each stage, in its own color, with solid halo rings.
export default function FunnelChartDitherExample() {
  return (
    <FunnelChart
      className="max-h-[400px]"
      data={data}
      layers={3}
      orientation="vertical"
      renderPattern={(id, color) => <DitherPattern color={color} from={0.55} id={id} kind="flat" />}
      aria-label="Marketing funnel from awareness to purchase"
    />
  );
}
