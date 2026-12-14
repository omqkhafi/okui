"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  panWaterfallRange,
  Waterfall,
  waterfallExtent,
  zoomWaterfallRange,
  type WaterfallNode,
} from "@/components/okui/waterfall";

const trace: WaterfallNode[] = [
  {
    value: "render",
    label: "render /dashboard",
    start: 0,
    duration: 1200,
    children: [
      { value: "session", label: "session", start: 20, duration: 80 },
      { value: "metrics", label: "metrics", start: 110, duration: 640 },
      { value: "alerts", label: "alerts", start: 110, duration: 260 },
      { value: "html", label: "stream html", start: 760, duration: 420 },
    ],
  },
];

const full = waterfallExtent(trace);

// `range` is the stretch of time the axis shows. Change it and the bars and ticks follow, with a
// transition that reduced motion removes; a bar outside the range shrinks to its edge.
// `zoomWaterfallRange` and `panWaterfallRange` keep a range inside the whole trace.
export default function WaterfallZoomExample() {
  const [range, setRange] = React.useState(full);
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setRange(zoomWaterfallRange(range, full, 0.5))}
        >
          Zoom in
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setRange(zoomWaterfallRange(range, full, 2))}
        >
          Zoom out
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setRange(panWaterfallRange(range, full, -200))}
        >
          Earlier
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setRange(panWaterfallRange(range, full, 200))}
        >
          Later
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setRange(full)}>
          Reset
        </Button>
      </div>
      <Waterfall
        aria-label="Dashboard render"
        items={trace}
        range={range}
        defaultExpanded={["render"]}
        defaultValue="metrics"
      />
    </div>
  );
}
