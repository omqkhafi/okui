import { useId } from "react";

import { PatternPreset } from "@/components/okui/chart-patterns";
import { Gauge } from "@/components/okui/gauge-chart";

const color = "var(--ok-series-1, var(--chart-1))";

// A pattern on the lit notches over a dim, solid track.
export default function GaugeChartPatternFillExample() {
  const pattern = `gauge-fill-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <div className="mx-auto w-full max-w-md">
      <Gauge
        activeFill={`url(#${pattern})`}
        inactiveFill={color}
        inactiveFillOpacity={0.4}
        centerValue={1840}
        defaultLabel="تجارب تحولت (30 يومًا)"
        formatOptions={{ maximumFractionDigits: 0 }}
        notchCornerRadius={7}
        spacing={0}
        startAngle={140}
        endAngle={400}
        value={66}
        minWidth={0}
      >
        <PatternPreset color={color} id={pattern} preset="diagonal-up" />
      </Gauge>
    </div>
  );
}
