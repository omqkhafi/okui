import { DitherPattern } from "@/components/okui/chart-dither";
import { PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "الإلكترونيات", value: 4250 },
  { label: "الملابس", value: 3120 },
  { label: "الأغذية", value: 2100 },
];

const fills = data.map((d, i) => ({ ...d, fill: `url(#pie-dither-${i})` }));

// A `radial` dither is sparse at the centre and solid at the edge. It reads the radius from the chart, and
// `colors` makes one pattern for each slice, with the ids `pie-dither-0`, `pie-dither-1` and so on.
export default function PieChartDitherExample() {
  return (
    <PieChart data={fills} size={280} aria-label="المبيعات حسب الفئة">
      <DitherPattern
        id="pie-dither"
        kind="radial"
        colors={["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"]}
      />
      {fills.map((d, i) => (
        <PieSlice index={i} key={d.label} />
      ))}
    </PieChart>
  );
}
