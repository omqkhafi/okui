import { useId } from "react";

import { PatternPreset } from "@/components/okui/chart-patterns";
import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";

const presets = ["diagonal-up", "horizontal", "vertical", "diagonal-down"] as const;

// `color` keeps the hover glow in step with each pattern.
const data = [
  { label: "Direct", value: 420 },
  { label: "Search", value: 310 },
  { label: "Social", value: 190 },
  { label: "Referral", value: 140 },
].map((item, index) => ({
  ...item,
  color: `var(--ok-series-${index + 1}, var(--chart-${index + 1}))`,
}));

function Sources({ donut }: { donut: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className="mx-auto aspect-square w-full max-w-[280px]">
      <PieChart
        data={data}
        cornerRadius={4}
        padAngle={0.03}
        innerRadius={donut ? 60 : 0}
        aria-label="Traffic sources"
      >
        {data.map((item, index) => (
          <PatternPreset
            key={`pattern-${item.label}`}
            id={`${uid}-p${index}`}
            color={item.color}
            preset={presets[index % presets.length]}
            strokeWidth={1.25}
          />
        ))}
        {data.map((item, index) => (
          <PieSlice key={item.label} index={index} fill={`url(#${uid}-p${index})`} />
        ))}
        {donut ? <PieCenter defaultLabel="Visits" /> : null}
      </PieChart>
    </div>
  );
}

// Every slice is hatched in its own direction, so the slices can be told apart without color.
export default function PieChartPatternedSlicesExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2">
      <Sources donut={false} />
      <Sources donut />
    </div>
  );
}
