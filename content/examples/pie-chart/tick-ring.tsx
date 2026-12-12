import { PieCenter, PieChart, PieTicks } from "@/components/okui/pie-chart";

const steps = [92, 68, 48, 32, 22];

// One grey per slice, stepped down from the foreground color.
const data = [
  { label: "Direct", value: 450 },
  { label: "Organic", value: 325 },
  { label: "Social", value: 175 },
  { label: "Referral", value: 150 },
  { label: "Email", value: 100 },
].map((item, index) => ({
  ...item,
  color: `color-mix(in oklch, var(--foreground) ${steps[index % steps.length]}%, transparent)`,
}));

// A monochrome donut of ticks that sweep in like a gauge; hovering leaves a trail of rising ticks.
export default function PieChartTickRingExample() {
  return (
    <div className="mx-auto aspect-square w-full max-w-[280px]">
      <PieChart data={data} innerRadius={72} aria-label="Traffic by source">
        <PieTicks hoverEffect="tick" />
        <PieCenter defaultLabel="Traffic" valueDisplay="percent" />
      </PieChart>
    </div>
  );
}
