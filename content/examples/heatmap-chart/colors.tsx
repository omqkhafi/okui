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

// The plain one: weeks run on without a break, and Monday, Wednesday and Friday are named.

// `colors` is your own scale, light to dark, so it can run through several hues. `legendLabels`
// renames the two ends of the key.
const scale = ["#0e7490", "#67d4ee", "#c9f27a", "#f6cf4c", "#ee7b35"];

export default function HeatmapChartColorsExample() {
  return (
    <HeatmapChart
      data={activity}
      cellSize={18}
      from="2026-01-01"
      to="2026-06-30"
      colors={scale}
      legend="gradient"
      legendLabels={["Faster", "Slower"]}
      format={(value) => `${value} minutes`}
      aria-label="Build time"
    />
  );
}
