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

// The four needle shapes.
export default function GaugeChartNeedlesExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
      <Tile caption={'needle="line"'}>
        <Gauge
          needle="line"
          ruler
          value={62}
          centerValue={62}
          defaultLabel="line"
          suffix="%"
          {...dial}
          minWidth={0}
        />
      </Tile>
      <Tile caption={'needle="gradient"'}>
        <Gauge
          needle
          ruler
          value={62}
          centerValue={62}
          defaultLabel="gradient"
          suffix="%"
          {...dial}
          minWidth={0}
        />
      </Tile>
      <Tile caption={'needle="triangle"'}>
        <Gauge
          needle="triangle"
          ruler
          value={62}
          centerValue={62}
          defaultLabel="triangle"
          suffix="%"
          {...dial}
          minWidth={0}
        />
      </Tile>
      <Tile caption={'needle="polygon"'}>
        <Gauge
          needle="polygon"
          ruler
          value={62}
          centerValue={62}
          defaultLabel="polygon"
          suffix="%"
          {...dial}
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
