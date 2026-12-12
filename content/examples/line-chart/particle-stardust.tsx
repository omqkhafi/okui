import { ChartTooltip, XAxis } from "@/components/okui/chart";
import { ParticleLine } from "@/components/okui/chart-particle-line";
import { LineChart } from "@/components/okui/line-chart";

const data = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(
    4200 + 900 * Math.sin(index / 3.2) + 420 * Math.sin(index / 1.4) + index * 70,
  ),
  previous: Math.round(
    3000 + 600 * Math.sin(index / 3.8 + 1.6) + 260 * Math.cos(index / 1.9) + index * 40,
  ),
}));

const PRIMARY = ["#ff3d7f", "#ff8fb8", "#ff5c9a", "#ffd6e6"];
const SECONDARY = ["#13b5a6", "#6fe3d3", "#2fc9b8", "#c9fff6"];

// A stardust reveal: each line grows from a soft glinting tip that leaves twinkling dust drifting
// upward, then hands off to a plain SVG line.
export default function LineChartParticleStardustExample() {
  return (
    <LineChart
      data={data}
      aria-label="Visitors"
      margin={{ top: 28, end: 24, bottom: 8, start: 24 }}
    >
      <ParticleLine
        colors={SECONDARY}
        dataKey="previous"
        label="Previous"
        density={3}
        effect="stardust"
        spread={110}
        stroke={SECONDARY[1]}
        strokeWidth={1.5}
      />
      <ParticleLine
        colors={PRIMARY}
        dataKey="visitors"
        label="Visitors"
        effect="stardust"
        stroke={PRIMARY[1]}
      />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
