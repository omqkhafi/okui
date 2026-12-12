"use client";

import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "الزوار", value: 96000 },
  { label: "المهتمون", value: 61000 },
  { label: "المؤهلون", value: 38500 },
  { label: "العروض", value: 21000 },
  { label: "المغلقة", value: 9800 },
];

// يكتب `formatValue` و`formatPercentage` الأرقام بطريقتك.
export default function FunnelChartFormattingExample() {
  return (
    <FunnelChart
      data={data}
      formatValue={(value) => `${value.toLocaleString("ar-u-nu-latn")} ر.س`}
      formatPercentage={(pct) => `${pct.toFixed(1)}%`}
      aria-label="قيمة الفرص في كل مرحلة"
    />
  );
}
