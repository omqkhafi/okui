import { Gauge } from "@/components/okui/gauge-chart";

// A track of notches with no label.
export default function GaugeChartLinearExample() {
  return (
    <Gauge
      orientation="linear"
      value={72}
      totalNotches={72}
      spacing={0}
      notchCornerRadius={3}
      inactiveFillOpacity={0.4}
      useGradient
      aria-label="الحصة المستخدمة"
    />
  );
}
