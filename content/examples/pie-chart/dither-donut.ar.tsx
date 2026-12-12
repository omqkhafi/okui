import { DitherPattern } from "@/components/okui/chart-dither";
import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "البناء", value: 4120 },
  { label: "الاختبار", value: 3010 },
  { label: "النشر", value: 2240 },
  { label: "أخرى", value: 1150 },
];

const fills = data.map((d, i) => ({ ...d, fill: `url(#donut-dither-${i})` }));

// On a donut the ramp starts at the inner radius. `from` and `to` run the other way here, so the inner edge is
// solid and the outer one thins out.
export default function PieChartDitherDonutExample() {
  return (
    <PieChart data={fills} innerRadius={80} padAngle={0.02} size={280} aria-label="الدوال">
      <DitherPattern
        id="donut-dither"
        kind="radial"
        from={1}
        to={0.15}
        cell={2}
        colors={["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"]}
      />
      {fills.map((d, i) => (
        <PieSlice index={i} key={d.label} />
      ))}
      <PieCenter defaultLabel="الدوال" />
    </PieChart>
  );
}
