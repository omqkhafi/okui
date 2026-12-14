"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { PieCenterShell } from "@/components/okui/pie-chart";

// `PieCenterShell` is the centre of a donut on its own, with no slices: a figure and a label that roll to a new
// value. On mount it counts up from 0.
export default function PieChartCenterShellExample() {
  const [value, setValue] = React.useState(72);
  return (
    <div className="flex flex-col items-center gap-4">
      <PieCenterShell
        centerValue={value}
        contextSize={220}
        innerRadiusPx={90}
        defaultLabel="Completed"
        suffix="%"
      />
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setValue(Math.round(Math.random() * 100))}
        >
          New value
        </Button>
      </div>
    </div>
  );
}
