"use client";

import { ScrubInput } from "@/components/okui/scrub-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `track` draws where the value sits between `min` and `max` as a quiet fill, from the side the
// language starts on.
export default function ScrubInputTrackExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <ScrubInput
        track
        label="Volume"
        defaultValue={35}
        min={0}
        max={100}
        unit="%"
        fullWidth
        onValueChange={outcome} // @outcome
      />
    </div>
  );
}
