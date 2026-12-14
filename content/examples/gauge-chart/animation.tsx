import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Gauge } from "@/components/okui/gauge-chart";

// The sweep starts from zero when the gauge comes in and goes on from where it is when the value
// changes. A new `key` mounts the gauge again, so it plays the entrance once more.
export default function GaugeChartAnimationExample() {
  const [value, setValue] = useState(38);
  const [replay, setReplay] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="w-full max-w-md">
        <Gauge
          key={replay}
          value={value}
          centerValue={value}
          defaultLabel="Cluster load"
          suffix="%"
          needle="line"
          ruler
          totalNotches={72}
          spacing={40}
          notchLengthPercent={34}
          notchCornerRadius={2}
          startAngle={148}
          endAngle={392}
          inactiveFillOpacity={0.7}
          minWidth={0}
        />
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setValue(Math.floor(10 + Math.random() * 85))}>
          Change value
        </Button>
        <Button variant="ghost" onClick={() => setReplay((n) => n + 1)}>
          Replay enter
        </Button>
      </div>
    </div>
  );
}
