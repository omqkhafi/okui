import { HeatmapChart } from "@/components/okui/heatmap-chart";

// المساهمات اليومية في الربع الأول. ضع بياناتك هنا.
const activity: Record<string, number> = {};
for (let day = 0; day < 90; day += 1) {
  const date = new Date(Date.UTC(2026, 0, 1 + day));
  const noise = Math.abs(Math.sin(day * 12.9898) * 43758.5453) % 1;
  if (noise > 0.8) continue;
  activity[date.toISOString().slice(0, 10)] = Math.ceil(noise * 12) + 1;
}

// `showValues` يكتب القيمة في يومها، ورقم يكتب الأيام التي بلغته فقط.
export default function HeatmapChartValuesExample() {
  return (
    <HeatmapChart
      data={activity}
      from="2026-01-01"
      to="2026-03-31"
      cellSize={26}
      showValues
      legend={false}
      aria-label="المساهمات"
    />
  );
}
