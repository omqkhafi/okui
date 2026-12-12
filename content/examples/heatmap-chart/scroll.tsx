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

// With `cellSize` the cells keep their size, and a calendar wider than its box scrolls sideways.
export default function HeatmapChartScrollExample() {
  return (
    <div className="w-full max-w-md">
      <HeatmapChart
        data={activity}
        year={2026}
        cellSize={14}
        gap={4}
        separators="month"
        aria-label="Contributions"
      />
    </div>
  );
}
