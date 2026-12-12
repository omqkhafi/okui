import type * as React from "react";

import { Gauge } from "@/components/okui/gauge-chart";

// The dial of the ruler and needle examples: thin, short notches on a wider arc.
const dial = {
  totalNotches: 72,
  spacing: 40,
  notchLengthPercent: 34,
  notchCornerRadius: 2,
  startAngle: 148,
  endAngle: 392,
  inactiveFillOpacity: 0.7,
} as const;

// A gauge with the settings it shows written under it.
function Tile({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <figure className="flex min-w-0 flex-col items-center gap-2">
      {children}
      <figcaption className="text-center font-mono text-xs text-muted-foreground" dir="ltr">
        {caption}
      </figcaption>
    </figure>
  );
}

// A scale inside the track, around it, or around it with labels in real units.
export default function GaugeChartRulerExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
      <Tile caption={"ruler"}>
        <Gauge
          ruler
          value={53}
          centerValue={53}
          defaultLabel="Inside"
          suffix="%"
          {...dial}
          minWidth={0}
        />
      </Tile>
      <Tile caption={'position: "outside", labels: "ends"'}>
        <Gauge
          arcStyle="solid"
          inactiveFillOpacity={0.6}
          ruler={{ position: "outside", ticks: 20, majorEvery: 5, labels: "ends" }}
          value={53}
          centerValue={53}
          defaultLabel="Outside"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={"labels: { min: 0, max: 8, format }"}>
        <Gauge
          arcStyle="solid"
          arcThickness={0.02}
          inactiveFillOpacity={0.6}
          centerValue={4.2}
          defaultLabel="rpm × 1000"
          formatOptions={{ maximumFractionDigits: 1 }}
          ruler={{
            position: "outside",
            ticks: 16,
            majorEvery: 4,
            labels: { min: 0, max: 8, format: (v) => `${v}k` },
          }}
          value={(4.2 / 8) * 100}
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
