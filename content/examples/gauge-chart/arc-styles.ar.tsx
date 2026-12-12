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

// Notches, one rounded stroke, or no track at all.
export default function GaugeChartArcStylesExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
      <Tile caption={'arcStyle="notches"'}>
        <Gauge
          value={64}
          centerValue={64}
          defaultLabel="شرائح"
          suffix="%"
          inactiveFillOpacity={0.4}
          minWidth={0}
        />
      </Tile>
      <Tile caption={'arcStyle="solid"'}>
        <Gauge
          arcStyle="solid"
          arcThickness={0.05}
          inactiveFillOpacity={0.6}
          value={64}
          centerValue={64}
          defaultLabel="متصل"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={'arcStyle="none" + progressRing'}>
        <Gauge
          arcStyle="none"
          progressRing
          value={64}
          centerValue={64}
          defaultLabel="بلا مسار"
          suffix="%"
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
