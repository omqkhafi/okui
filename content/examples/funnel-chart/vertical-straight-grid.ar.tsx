import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "الزوار", value: 12400, displayValue: "12.4 ألف" },
  { label: "المهتمون", value: 6800, displayValue: "6.8 ألف" },
  { label: "المؤهلون", value: 3200, displayValue: "3.2 ألف" },
  { label: "العروض", value: 1500, displayValue: "1.5 ألف" },
  { label: "المغلقة", value: 620, displayValue: "620" },
];

// اتجاه رأسي وحواف مستقيمة وخطوط شبكة بلا أشرطة.
export default function FunnelChartVerticalStraightGridExample() {
  return (
    <FunnelChart
      data={data}
      className="max-h-[360px]"
      color="var(--chart-1)"
      edges="straight"
      grid={{ bands: false, lines: true }}
      layers={3}
      orientation="vertical"
      aria-label="مسار المبيعات من الزوار إلى الصفقات المغلقة"
    />
  );
}
