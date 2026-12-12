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

// A thin value ring around the track.
export default function GaugeChartProgressRingExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
      <Tile caption={"progressRing"}>
        <Gauge
          progressRing
          inactiveFillOpacity={0.35}
          value={71}
          centerValue={71}
          defaultLabel="Notches + ring"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={"progressRing={{ color, width, gap }}"}>
        <Gauge
          arcStyle="none"
          progressRing={{ color: "var(--ok-series-3, var(--chart-3))", width: 0.022, gap: 0 }}
          value={71}
          centerValue={71}
          defaultLabel="Ring only"
          suffix="%"
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
