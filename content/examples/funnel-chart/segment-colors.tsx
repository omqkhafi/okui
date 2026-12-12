import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "Awareness", value: 4100, color: "var(--chart-1)" },
  { label: "Interest", value: 2957, color: "var(--chart-2)" },
  { label: "Consideration", value: 1084, color: "var(--chart-3)" },
  { label: "Intent", value: 1038, color: "var(--chart-4)" },
  { label: "Purchase", value: 320, color: "var(--chart-5)" },
];

// Each stage with its own color from the chart colors.
export default function FunnelChartSegmentColorsExample() {
  return (
    <FunnelChart data={data} layers={3} aria-label="Marketing funnel from awareness to purchase" />
  );
}
