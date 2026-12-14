"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Countdown } from "@/components/okui/countdown";
import { useCountdown } from "@/hooks/okui/use-countdown";

// At zero the digits give way to a message, and `onComplete` runs once.
export default function CountdownCompleteExample() {
  const [finished, setFinished] = React.useState(0);
  const countdown = useCountdown({ duration: 5, onComplete: () => setFinished((n) => n + 1) });
  return (
    <div className="flex flex-col items-start gap-4">
      <Countdown
        controller={countdown}
        completeLabel="Live now"
        variant="success"
        label="Starts in"
      />
      <div className="flex items-center gap-3">
        <Button size="sm" variant="secondary" onClick={countdown.restart}>
          Restart
        </Button>
        <span className="text-sm text-muted-foreground">Completed: {finished}</span>
      </div>
    </div>
  );
}
