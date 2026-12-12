import { DitherPattern } from "@/components/okui/chart-dither";
import { PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "البناء", value: 4120 },
  { label: "الاختبار", value: 3010 },
  { label: "النشر", value: 2240 },
  { label: "أخرى", value: 1150 },
];

const fills = data.map((d, i) => ({ ...d, fill: `url(#tone-${i})` }));

// `kind="flat"` paints one density everywhere. Several, with different `from` values, make a one-color palette.
export default function PieChartDitherFlatExample() {
  return (
    <PieChart data={fills} padAngle={0.03} size={280} aria-label="وقت خط الإنتاج">
      {[1, 0.7, 0.45, 0.25].map((tone, i) => (
        <DitherPattern key={tone} id={`tone-${i}`} kind="flat" from={tone} color="var(--chart-1)" />
      ))}
      {fills.map((d, i) => (
        <PieSlice index={i} key={d.label} />
      ))}
    </PieChart>
  );
}
