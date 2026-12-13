import * as React from "react";

import { Marquee } from "@/components/okui/marquee";
import { useOutcome } from "@/docs/outcome"; // @outcome

const words = ["Planning", "Roadmaps", "Cycles", "Docs", "Reports", "Search", "Alerts"];

// `controls` adds a pause button. Hold the state yourself with `paused` and `onPausedChange`.
export default function MarqueeControlsExample() {
  const outcome = useOutcome(); // @outcome
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="flex w-full flex-col gap-2">
      <Marquee
        label="Features"
        controls
        paused={paused}
        onPausedChange={(next) => {
          setPaused(next);
          outcome(next); // @outcome
        }}
      >
        {words.map((word) => (
          <div
            key={word}
            className="flex h-12 items-center rounded-(--ok-radius-control) border border-border bg-card px-6 text-sm font-medium text-card-foreground"
          >
            {word}
          </div>
        ))}
      </Marquee>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {paused ? "Paused by you" : "Moving"}
      </p>
    </div>
  );
}
