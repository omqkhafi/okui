import { HeatmapChart } from "@/components/okui/heatmap-chart";

// Daily profit and loss for the first half of the year. Stand in your own data here.
const profit: Record<string, number> = {};
for (let day = 0; day < 181; day += 1) {
  const date = new Date(Date.UTC(2026, 0, 1 + day));
  if (date.getUTCDay() === 0 || date.getUTCDay() === 6) continue;
  const noise = Math.sin(day * 12.9898) * 43758.5453;
  profit[date.toISOString().slice(0, 10)] = Math.round((noise % 1) * 240);
}

// `scale="diverging"` colors a day above zero with the tone and below it with the red.
export default function HeatmapChartDivergingExample() {
  return (
    <HeatmapChart
      data={profit}
      from="2026-01-01"
      to="2026-06-30"
      scale="diverging"
      cellSize={18}
      format={(value) => `${value > 0 ? "+" : ""}${value} USD`}
      aria-label="Daily profit and loss"
    />
  );
}
