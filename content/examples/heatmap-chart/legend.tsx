import { HeatmapChart } from "@/components/okui/heatmap-chart";

// A year of activity, quiet at the weekend and busy in the week. Stand in your own data here.
const activity: Record<string, number> = {};
for (let day = 0; day < 365; day += 1) {
  const date = new Date(Date.UTC(2026, 0, 1 + day));
  const noise = Math.abs(Math.sin(day * 12.9898) * 43758.5453) % 1;
  const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6;
  if (noise > (weekend ? 0.35 : 0.8)) continue;
  activity[date.toISOString().slice(0, 10)] = Math.ceil(noise * (weekend ? 5 : 12)) + 1;
}

// Point at a step of the key and only the days with that shade stay clear. The gradient key is one bar.
export default function HeatmapChartLegendExample() {
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <HeatmapChart
        data={activity}
        cellSize={16}
        from="2026-01-01"
        to="2026-06-30"
        legend="steps"
        aria-label="Key of steps"
      />
      <HeatmapChart
        data={activity}
        cellSize={16}
        from="2026-01-01"
        to="2026-06-30"
        legend="gradient"
        aria-label="Key as a gradient"
      />
    </div>
  );
}
