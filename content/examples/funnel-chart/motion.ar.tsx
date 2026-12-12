import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "الزوار", value: 12400, displayValue: "12.4 ألف" },
  { label: "المهتمون", value: 6800, displayValue: "6.8 ألف" },
  { label: "المؤهلون", value: 3200, displayValue: "3.2 ألف" },
  { label: "العروض", value: 1500, displayValue: "1.5 ألف" },
  { label: "المغلقة", value: 620, displayValue: "620" },
];

// نابض للظهور وفاصل أطول بين المراحل.
export default function FunnelChartMotionExample() {
  return (
    <FunnelChart
      data={data}
      enterTransition={{ type: "spring", stiffness: 140, damping: 14 }}
      staggerDelay={0.25}
      aria-label="مسار المبيعات من الزوار إلى الصفقات المغلقة"
    />
  );
}
