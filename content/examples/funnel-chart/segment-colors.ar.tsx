import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "الوعي", value: 4100, color: "var(--chart-1)" },
  { label: "الاهتمام", value: 2957, color: "var(--chart-2)" },
  { label: "المفاضلة", value: 1084, color: "var(--chart-3)" },
  { label: "النية", value: 1038, color: "var(--chart-4)" },
  { label: "الشراء", value: 320, color: "var(--chart-5)" },
];

// لكل مرحلة لونها من ألوان المخطط.
export default function FunnelChartSegmentColorsExample() {
  return <FunnelChart data={data} layers={3} aria-label="قمع التسويق من الوعي إلى الشراء" />;
}
