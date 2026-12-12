"use client";

import { DitherPattern } from "@/components/okui/chart-dither";
import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "الوعي", value: 4100, color: "var(--chart-1)" },
  { label: "الاهتمام", value: 2957, color: "var(--chart-2)" },
  { label: "المفاضلة", value: 1084, color: "var(--chart-3)" },
  { label: "النية", value: 1038, color: "var(--chart-4)" },
  { label: "الشراء", value: 320, color: "var(--chart-5)" },
];

// نقش تنقيط مسطح على لب كل مرحلة بلونها، مع حلقات خارجية مصمتة.
export default function FunnelChartDitherExample() {
  return (
    <FunnelChart
      className="max-h-[400px]"
      data={data}
      layers={3}
      orientation="vertical"
      renderPattern={(id, color) => <DitherPattern color={color} from={0.55} id={id} kind="flat" />}
      aria-label="قمع التسويق من الوعي إلى الشراء"
    />
  );
}
