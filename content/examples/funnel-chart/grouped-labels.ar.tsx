import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "الزوار", value: 12400, displayValue: "12.4 ألف" },
  { label: "المهتمون", value: 6800, displayValue: "6.8 ألف" },
  { label: "المؤهلون", value: 3200, displayValue: "3.2 ألف" },
  { label: "العروض", value: 1500, displayValue: "1.5 ألف" },
  { label: "المغلقة", value: 620, displayValue: "620" },
];

// القيمة والنسبة والاسم مجموعة متراصة واحدة.
export default function FunnelChartGroupedLabelsExample() {
  return (
    <FunnelChart
      data={data}
      color="var(--chart-1)"
      labelAlign="center"
      labelLayout="grouped"
      labelOrientation="vertical"
      layers={3}
      aria-label="مسار المبيعات من الزوار إلى الصفقات المغلقة"
    />
  );
}
