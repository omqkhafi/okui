import { useId } from "react";
import type * as React from "react";

import { PatternPreset } from "@/components/okui/chart-patterns";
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

// A wedge from the start to the value: a sweep of light, a glow toward the rim, or a pattern.
export default function GaugeChartSectorsExample() {
  const pattern = `sector-pattern-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
      <Tile caption={'gradient: "conic"'}>
        <Gauge
          arcStyle="none"
          sector
          progressRing
          value={68}
          centerValue={68}
          defaultLabel="Conic"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={'gradient: "radial"'}>
        <Gauge
          arcStyle="solid"
          arcThickness={0.02}
          sector={{ gradient: "radial", innerRadius: 0.3 }}
          inactiveFillOpacity={0.6}
          value={68}
          centerValue={68}
          defaultLabel="Radial"
          suffix="%"
          minWidth={0}
        />
      </Tile>
      <Tile caption={'gradient: "none" + url(#pattern)'}>
        <Gauge
          arcStyle="none"
          progressRing
          sector={{ gradient: "none", color: `url(#${pattern})`, innerRadius: 0.5, opacity: 1 }}
          value={68}
          centerValue={68}
          defaultLabel="Pattern"
          suffix="%"
          minWidth={0}
        >
          <PatternPreset
            color="var(--ok-series-1, var(--chart-1))"
            id={pattern}
            preset="diagonal-up"
          />
        </Gauge>
      </Tile>
    </div>
  );
}
