import { useId } from "react";

import { DitherPattern } from "@/components/okui/chart-dither";
import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "Direct", value: 420 },
  { label: "Search", value: 310 },
  { label: "Social", value: 190 },
  { label: "Referral", value: 140 },
].map((item, index) => ({
  ...item,
  color: `var(--ok-series-${index + 1}, var(--chart-${index + 1}))`,
}));

// The ramp is solid at the rim and thins out into single squares toward the hole.
export default function PieChartPixelDonutExample() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className="mx-auto aspect-square w-full max-w-[280px]">
      <PieChart
        data={data}
        cornerRadius={2}
        innerRadius={60}
        padAngle={0.03}
        aria-label="Traffic sources"
      >
        <DitherPattern
          id={`${uid}-dither`}
          kind="radial"
          from={0.1}
          colors={data.map((item) => item.color)}
        />
        {data.map((item, index) => (
          <PieSlice
            key={item.label}
            index={index}
            fill={`url(#${uid}-dither-${index})`}
            showGlow={false}
          />
        ))}
        <PieCenter defaultLabel="Visits" />
      </PieChart>
    </div>
  );
}
