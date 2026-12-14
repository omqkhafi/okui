"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { UndoToaster, useUndoToast, type UndoToastIndicator } from "@/components/okui/undo-toast";

type Position = "top-start" | "top-center" | "bottom-start" | "bottom-center" | "bottom-end";

const INDICATORS: UndoToastIndicator[] = ["ring", "bar", "none"];
const POSITIONS: Position[] = [
  "top-start",
  "top-center",
  "bottom-start",
  "bottom-center",
  "bottom-end",
];

// The countdown is a ring with the seconds in it, or a bar that drains toward the end of the line
// (and the other way on an Arabic page), or nothing: the sentence says the time too. The toast sits
// where `position` puts it, and start and end follow the page direction.
export default function UndoToastLookExample() {
  const [indicator, setIndicator] = React.useState<UndoToastIndicator>("ring");
  const [position, setPosition] = React.useState<Position>("bottom-center");
  const undo = useUndoToast({ duration: 8000 });

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap gap-2">
        {INDICATORS.map((value) => (
          <Button
            key={value}
            size="sm"
            variant={indicator === value ? "default" : "secondary"}
            aria-pressed={indicator === value}
            onClick={() => setIndicator(value)}
          >
            {value}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {POSITIONS.map((value) => (
          <Button
            key={value}
            size="sm"
            variant={position === value ? "default" : "secondary"}
            aria-pressed={position === value}
            onClick={() => setPosition(value)}
          >
            {value}
          </Button>
        ))}
      </div>
      <Button
        variant="secondary"
        onClick={() => undo.push({ key: String(Date.now()), item: null, kind: "archive" })}
      >
        Archive a thread
      </Button>
      <UndoToaster controller={undo} indicator={indicator} position={position} />
    </div>
  );
}
