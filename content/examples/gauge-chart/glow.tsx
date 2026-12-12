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

// A soft bloom round the lit part of the gauge.
export default function GaugeChartGlowExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
      <Tile caption={"glow"}>
        <Gauge
          activeFill="#38bdf8"
          glow
          inactiveFillOpacity={0.25}
          totalNotches={60}
          value={74}
          centerValue={74}
          defaultLabel="Lit notches"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={"glow={{ blur: 10, intensity: 1 }}"}>
        <Gauge
          activeFill="#a855f7"
          arcStyle="solid"
          glow={{ blur: 10, intensity: 1 }}
          inactiveFillOpacity={0.5}
          value={74}
          centerValue={74}
          defaultLabel="Solid arc"
          suffix="%"
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
