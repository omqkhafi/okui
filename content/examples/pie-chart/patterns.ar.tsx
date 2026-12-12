import { PatternPreset } from "@/components/okui/chart-patterns";
import { PieChart, PieSlice } from "@/components/okui/pie-chart";

const presets = ["diagonal-up", "dots", "grid"] as const;

const data = [
  { label: "الحاسوب", value: 48, fill: "url(#pie-pattern-0)" },
  { label: "الجوال", value: 32, fill: "url(#pie-pattern-1)" },
  { label: "اللوحي", value: 20, fill: "url(#pie-pattern-2)" },
];

// A `fill` can be a pattern. The slices are told apart without color, so a reader who cannot tell the colors
// apart still can.
export default function PieChartPatternsExample() {
  return (
    <PieChart data={data} size={260} padAngle={0.02} aria-label="الزيارات حسب الجهاز">
      {presets.map((preset, index) => (
        <PatternPreset key={preset} id={`pie-pattern-${index}`} preset={preset} />
      ))}
      {data.map((item, index) => (
        <PieSlice index={index} key={item.label} />
      ))}
    </PieChart>
  );
}
