"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { UndoToaster, useUndoToast } from "@/components/okui/undo-toast";

const DURATIONS = [
  { label: "3 s", value: 3000 },
  { label: "6 s", value: 6000 },
  { label: "No end", value: Infinity },
] as const;

// `duration` is how long a removal can be undone. It is the time of the next window, so changing
// it does not move one that is running. `Infinity` never runs out: only Undo, the close button,
// Escape or a swipe ends it. Hover or focus holds the countdown, so there is time to reach Undo.
export default function UndoToastDurationExample() {
  const [duration, setDuration] = React.useState<number>(6000);
  const [count, setCount] = React.useState(0);
  const undo = useUndoToast({
    duration,
    onCommit: (entries) => setCount((n) => n + entries.length),
  });

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex gap-2">
        {DURATIONS.map((option) => (
          <Button
            key={option.label}
            size="sm"
            variant={duration === option.value ? "default" : "secondary"}
            aria-pressed={duration === option.value}
            onClick={() => setDuration(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <Button
        variant="secondary"
        onClick={() => undo.push({ key: String(Date.now()), item: null })}
      >
        Delete a message
      </Button>
      <p className="text-sm text-muted-foreground">Deleted for good: {count}</p>
      <UndoToaster controller={undo} closeButton />
    </div>
  );
}
