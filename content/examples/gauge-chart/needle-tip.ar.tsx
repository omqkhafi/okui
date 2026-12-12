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

// Where the needle ends: inside the track, at its edge, or past the outermost layer.
export default function GaugeChartNeedleTipExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
      <Tile caption={'tip: "inner"'}>
        <Gauge
          arcStyle="solid"
          inactiveFillOpacity={0.6}
          ruler={{ position: "outside", ticks: 20, majorEvery: 5 }}
          needle={{ variant: "triangle", tip: "inner", length: 0.3, width: 8 }}
          value={62}
          centerValue={62}
          defaultLabel="داخلي"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={'tip: "outer"'}>
        <Gauge
          arcStyle="solid"
          inactiveFillOpacity={0.6}
          ruler={{ position: "outside", ticks: 20, majorEvery: 5 }}
          needle={{ variant: "triangle", tip: "outer", length: 0.3, width: 8 }}
          value={62}
          centerValue={62}
          defaultLabel="خارجي"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={'tip: "edge"'}>
        <Gauge
          arcStyle="solid"
          inactiveFillOpacity={0.6}
          ruler={{ position: "outside", ticks: 20, majorEvery: 5 }}
          needle={{ variant: "triangle", tip: "edge", length: 0.3, width: 8 }}
          value={62}
          centerValue={62}
          defaultLabel="الحافة"
          suffix="%"
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
