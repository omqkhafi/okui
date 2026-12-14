"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "الشمال", value: 40 },
  { label: "الجنوب", value: 30 },
  { label: "الشرق", value: 20 },
  { label: "الغرب", value: 10 },
];

// `hoveredIndex` and `onHoverChange` let you drive the active slice yourself, for instance from buttons beside the
// chart. The keyboard moves it too: Tab to the chart, then the arrow keys, Home, End and Escape.
export default function PieChartControlledExample() {
  const [active, setActive] = React.useState<number | null>(null);
  return (
    <div className="flex flex-col items-center gap-4">
      <PieChart
        data={data}
        size={240}
        innerRadius={76}
        padAngle={0.02}
        hoveredIndex={active}
        onHoverChange={setActive}
        aria-label="المبيعات حسب المنطقة"
      >
        {data.map((item, index) => (
          <PieSlice index={index} key={item.label} />
        ))}
        <PieCenter defaultLabel="الحصة" valueDisplay="percent" />
      </PieChart>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {data.map((item, index) => (
          <Button
            key={item.label}
            size="sm"
            variant={active === index ? "default" : "secondary"}
            onClick={() => setActive(active === index ? null : index)}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
