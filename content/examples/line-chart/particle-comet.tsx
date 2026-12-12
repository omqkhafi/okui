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

const PRIMARY = ["#2b7fff", "#5cc8ff", "#3aa0ff", "#c8f0ff"];
const SECONDARY = ["#7c4dff", "#b39dff", "#9575ff", "#e3d9ff"];

// A comet reveal: each line grows behind a large glowing head that streams a long tail of embers back
// along it, then hands off to a plain SVG line.
export default function LineChartParticleCometExample() {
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
        effect="comet"
        spread={110}
        stroke={SECONDARY[1]}
        strokeWidth={1.5}
      />
      <ParticleLine
        colors={PRIMARY}
        dataKey="visitors"
        label="Visitors"
        effect="comet"
        stroke={PRIMARY[1]}
      />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
