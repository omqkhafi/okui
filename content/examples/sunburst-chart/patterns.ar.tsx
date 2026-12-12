import { PatternPreset } from "@/components/okui/chart-patterns";
import {
  buildArcs,
  SunburstCenter,
  SunburstChart,
  SunburstHint,
  SunburstSegment,
  type SunburstNode,
} from "@/components/okui/sunburst-chart";
import { resolveColor } from "@/lib/okui/chart-core";

const data: SunburstNode = {
  name: "الإيرادات",
  children: [
    {
      name: "المنتجات",
      children: [
        { name: "المؤسسات", value: 198 },
        { name: "المحترفون", value: 145 },
        { name: "المبتدئة", value: 95 },
      ],
    },
    {
      name: "الخدمات",
      children: [
        { name: "الاستشارات", value: 160 },
        { name: "الدعم", value: 90 },
        { name: "التدريب", value: 55 },
      ],
    },
    {
      name: "الشركاء",
      children: [
        { name: "الإحالات", value: 120 },
        { name: "المسوقون", value: 75 },
      ],
    },
  ],
};

const presets = ["diagonal-up", "dots", "diagonal-down"] as const;

// One pattern over each category's color, so the branches differ without color too.
export default function SunburstChartPatternsExample() {
  const { arcs } = buildArcs(data);

  return (
    <SunburstChart data={data} size={360}>
      {presets.map((preset, index) => (
        <PatternPreset
          key={preset}
          id={`sunburst-${preset}`}
          preset={preset}
          color="var(--background)"
          tileBackground={resolveColor(undefined, index)}
          strokeWidth={2}
        />
      ))}
      {arcs.map((arc) => (
        <SunburstSegment
          index={arc.arcIndex}
          key={arc.id}
          fill={`url(#sunburst-${presets[arc.categoryIndex % presets.length]})`}
        />
      ))}
      <SunburstCenter />
      <SunburstHint />
    </SunburstChart>
  );
}
