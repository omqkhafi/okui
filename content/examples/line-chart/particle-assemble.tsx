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

const PRIMARY = ["#c8891a", "#ffd45e", "#f2a91f", "#ffe9a3"];
const SECONDARY = ["#7d8594", "#b4bcc9", "#8d95a3", "#d5dbe4"];

// A particle reveal: a swarm swirls in and condenses onto two lines, gold over silver, then hands off to
// plain SVG lines that the tooltip and the axis use as any other.
export default function LineChartParticleAssembleExample() {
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
        effect="assemble"
        spread={110}
        stroke={SECONDARY[1]}
        strokeWidth={1.5}
      />
      <ParticleLine
        colors={PRIMARY}
        dataKey="visitors"
        label="Visitors"
        effect="assemble"
        stroke={PRIMARY[1]}
      />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
