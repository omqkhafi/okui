import { DitherPattern } from "@/components/okui/chart-dither";
import { PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "Build", value: 4120 },
  { label: "Test", value: 3010 },
  { label: "Deploy", value: 2240 },
  { label: "Other", value: 1150 },
];

const fills = data.map((d, i) => ({ ...d, fill: `url(#tone-${i})` }));

// `kind="flat"` paints one density everywhere. Several, with different `from` values, make a one-color palette.
export default function PieChartDitherFlatExample() {
  return (
    <PieChart data={fills} padAngle={0.03} size={280} aria-label="Pipeline time">
      {[1, 0.7, 0.45, 0.25].map((tone, i) => (
        <DitherPattern key={tone} id={`tone-${i}`} kind="flat" from={tone} color="var(--chart-1)" />
      ))}
      {fills.map((d, i) => (
        <PieSlice index={i} key={d.label} />
      ))}
    </PieChart>
  );
}
