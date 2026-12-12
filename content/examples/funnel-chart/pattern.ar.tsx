"use client";

import { PatternPreset } from "@/components/okui/chart-patterns";
import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "الزوار", value: 12400, displayValue: "12.4 ألف" },
  { label: "المهتمون", value: 6800, displayValue: "6.8 ألف" },
  { label: "المؤهلون", value: 3200, displayValue: "3.2 ألف" },
  { label: "العروض", value: 1500, displayValue: "1.5 ألف" },
  { label: "المغلقة", value: 620, displayValue: "620" },
];

// خطوط مائلة على الحلقة الداخلية عبر `renderPattern`، وتبقى الحلقات الخارجية مصمتة.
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
      aria-label="مسار المبيعات من الزوار إلى الصفقات المغلقة"
    />
  );
}
