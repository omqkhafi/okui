import type * as React from "react";

import { Gauge } from "@/components/okui/gauge-chart";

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

// Rings of dots inside the dial that light up to the value.
export default function GaugeChartDotsExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
      <Tile caption={"dots"}>
        <Gauge
          arcStyle="solid"
          dots
          inactiveFillOpacity={0.6}
          value={83}
          centerValue={83}
          defaultLabel="Behind a solid arc"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={"dots={{ rings: 7, spacing: 0.032, radius: 2.2 }}"}>
        <Gauge
          arcStyle="none"
          dots={{ rings: 7, spacing: 0.032, radius: 2.2 }}
          progressRing
          value={83}
          centerValue={83}
          defaultLabel="Uptime score"
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
