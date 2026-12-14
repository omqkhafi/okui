"use client";

import { Button } from "@/components/okui/button";
import { Countdown } from "@/components/okui/countdown";
import { useCountdown } from "@/hooks/okui/use-countdown";

// The hook owns the clock and the buttons drive it. `start` also continues a paused count.
export default function CountdownControllerExample() {
  const countdown = useCountdown({ duration: 120, autoStart: false });
  const running = countdown.status === "running";
  const label = countdown.complete
    ? "Restart"
    : running
      ? "Pause"
      : countdown.status === "paused"
        ? "Resume"
        : "Start";
  return (
    <div className="flex flex-col items-start gap-4">
      <Countdown controller={countdown} units={["minutes", "seconds"]} label="Break timer" />
      <div className="flex gap-2">
        <Button
          size="sm"
          onClick={
            countdown.complete ? countdown.restart : running ? countdown.pause : countdown.start
          }
        >
          {label}
        </Button>
        <Button size="sm" variant="secondary" onClick={countdown.reset}>
          Reset
        </Button>
      </div>
    </div>
  );
}
