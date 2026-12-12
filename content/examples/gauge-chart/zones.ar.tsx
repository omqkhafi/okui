import type * as React from "react";

import { Gauge } from "@/components/okui/gauge-chart";

const zones = [
  { from: 0, to: 60, color: "#22c55e" },
  { from: 60, to: 85, color: "#f59e0b" },
  { from: 85, to: 100, color: "#ef4444" },
];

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

// Colored ranges as a band around the track, as the color of the fill, or both.
export default function GaugeChartZonesExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
      <Tile caption={'zoneDisplay="band"'}>
        <Gauge
          arcStyle="solid"
          zones={zones}
          inactiveFillOpacity={0.6}
          value={78}
          centerValue={78}
          defaultLabel="شريط"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={'zoneDisplay="fill"'}>
        <Gauge
          zones={zones}
          zoneDisplay="fill"
          totalNotches={60}
          inactiveFillOpacity={0.3}
          value={92}
          centerValue={92}
          defaultLabel="تعبئة"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={'zoneDisplay="both"'}>
        <Gauge
          arcStyle="solid"
          zones={zones}
          zoneDisplay="both"
          inactiveFillOpacity={0.6}
          value={92}
          centerValue={92}
          defaultLabel="كلاهما"
          suffix="%"
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
