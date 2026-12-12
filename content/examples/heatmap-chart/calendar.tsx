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

// Round cells, a block for each quarter, the tooltip and a Less-to-More key.
export default function HeatmapChartCalendarExample() {
  return (
    <HeatmapChart
      data={activity}
      year={2026}
      shape="circle"
      separators="quarter"
      weekdays="all"
      format={(value) => `${value} contributions`}
      aria-label="Contributions"
    />
  );
}
