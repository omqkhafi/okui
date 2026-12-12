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

// `tone` is the color the shades take, and `levels` how many there are, the empty one included.
export default function HeatmapChartTonesExample() {
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <HeatmapChart
        data={activity}
        cellSize={16}
        from="2026-01-01"
        to="2026-06-30"
        aria-label="لون التمييز في السمة، وهو الافتراضي"
      />
      <HeatmapChart
        data={activity}
        cellSize={16}
        from="2026-01-01"
        to="2026-06-30"
        tone="info"
        levels={3}
        aria-label="أزرق، ثلاث درجات"
      />
      <HeatmapChart
        data={activity}
        cellSize={16}
        from="2026-01-01"
        to="2026-06-30"
        tone="warning"
        levels={7}
        aria-label="كهرماني، سبع درجات"
      />
      <HeatmapChart
        data={activity}
        cellSize={16}
        from="2026-01-01"
        to="2026-06-30"
        tone="neutral"
        aria-label="رمادي"
      />
    </div>
  );
}
