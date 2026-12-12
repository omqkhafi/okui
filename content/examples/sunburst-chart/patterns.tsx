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
  name: "Revenue",
  children: [
    {
      name: "Product",
      children: [
        { name: "Enterprise", value: 198 },
        { name: "Pro", value: 145 },
        { name: "Starter", value: 95 },
      ],
    },
    {
      name: "Services",
      children: [
        { name: "Consulting", value: 160 },
        { name: "Support", value: 90 },
        { name: "Training", value: 55 },
      ],
    },
    {
      name: "Partners",
      children: [
        { name: "Referrals", value: 120 },
        { name: "Affiliates", value: 75 },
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
