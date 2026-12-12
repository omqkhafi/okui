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

// A ringed disc behind the figure.
export default function GaugeChartCenterDiscExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
      <Tile caption={"centerDisc"}>
        <Gauge
          arcStyle="none"
          centerDisc
          sector
          value={68}
          centerValue={68}
          defaultLabel="Disc + sector"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={"centerDisc={{ radius, stroke, strokeWidth }}"}>
        <Gauge
          arcStyle="solid"
          centerDisc={{
            radius: 0.22,
            stroke: "var(--ok-series-1, var(--chart-1))",
            strokeOpacity: 1,
            strokeWidth: 2,
          }}
          needle={{ variant: "line", tip: "outer", length: 0.45 }}
          inactiveFillOpacity={0.6}
          value={68}
          centerValue={68}
          defaultLabel="Custom ring"
          suffix="%"
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
