import { useState } from "react";

import { resolveColor } from "@/lib/okui/chart-core";
import { Ring, RingCenter, RingChart, type RingData } from "@/components/okui/ring-chart";

const data: RingData[] = [
  { label: "عضوي", value: 4250, maxValue: 5000 },
  { label: "مدفوع", value: 3120, maxValue: 5000 },
  { label: "البريد", value: 2100, maxValue: 5000 },
  { label: "التواصل", value: 1580, maxValue: 5000 },
  { label: "الإحالة", value: 1050, maxValue: 5000 },
  { label: "مباشر", value: 747, maxValue: 5000, color: "var(--muted-foreground)" },
];

// Six rings that each show a share of 5,000. The rings and the list beside them share one hover state, so pointing at a
// channel in either lights it in both.
export default function RingChartOverviewExample() {
  const [hovered, setHovered] = useState<number | null>(null);
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
      <RingChart
        data={data}
        size={300}
        hoveredIndex={hovered}
        onHoverChange={setHovered}
        aria-label="الجلسات حسب القناة"
      >
        {data.map((item, index) => (
          <Ring key={item.label} index={index} />
        ))}
        <RingCenter defaultLabel="إجمالي الجلسات" />
      </RingChart>
      <ul className="flex flex-col gap-1.5">
        {data.map((item, index) => (
          <li
            key={item.label}
            className="flex items-center gap-3 text-sm tabular-nums"
            style={{ opacity: hovered === null || hovered === index ? 1 : 0.45 }}
            onPointerEnter={() => setHovered(index)}
            onPointerLeave={() => setHovered(null)}
          >
            <span
              className="size-2 rounded-full"
              style={{ background: resolveColor(item.color, index) }}
            />
            <span className="w-20 text-(--muted-foreground)">{item.label}</span>
            <span className="w-12 text-end">{item.value.toLocaleString("ar-u-nu-latn")}</span>
            <span className="w-10 text-end text-(--muted-foreground)">
              {Math.round((item.value / item.maxValue) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
