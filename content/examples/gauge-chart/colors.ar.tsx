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

// Colors of the theme, of a palette, or your own.
export default function GaugeChartColorsExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
      <Tile caption={'palette="ocean"'}>
        <Gauge
          palette="ocean"
          useGradient
          value={64}
          centerValue={64}
          defaultLabel="المحيط"
          suffix="%"
          inactiveFillOpacity={0.4}
          minWidth={0}
        />
      </Tile>
      <Tile caption={'colors={["chart-3"]}'}>
        <Gauge
          arcStyle="solid"
          colors={["chart-3"]}
          inactiveFillOpacity={0.6}
          value={64}
          centerValue={64}
          defaultLabel="اللون الثالث"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={"activeGradient"}>
        <Gauge
          useGradient
          activeGradient={["#f97316", "#e11d48"]}
          inactiveFillOpacity={0.25}
          value={64}
          centerValue={64}
          defaultLabel="ألوانك"
          suffix="%"
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
