import { useId } from "react";

import { DitherPattern } from "@/components/okui/chart-dither";
import { Gauge } from "@/components/okui/gauge-chart";

// A flat dithered tone as the paint of the sector, with a progress ring outside. A gauge draws around the
// middle of its box, not (0, 0), so a flat tone works here where a radial ramp would not.
export default function GaugeChartDitherExample() {
  const dither = `gauge-dither-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <div className="mx-auto w-full max-w-md">
      <Gauge
        arcStyle="none"
        progressRing
        sector={{ gradient: "none", color: `url(#${dither})`, innerRadius: 0.5, opacity: 1 }}
        centerValue={64}
        defaultLabel="حمل المعالج"
        formatOptions={{ maximumFractionDigits: 0 }}
        suffix="%"
        value={64}
        minWidth={0}
      >
        <DitherPattern
          color="var(--ok-series-1, var(--chart-1))"
          from={0.5}
          id={dither}
          kind="flat"
        />
      </Gauge>
    </div>
  );
}
