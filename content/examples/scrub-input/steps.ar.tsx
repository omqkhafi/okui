"use client";

import { ScrubInput } from "@/components/okui/scrub-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// One step is 0.05. Shift takes 0.5 and Alt takes 0.01, with the keys as well as with a drag, and
// they can be pressed or let go in the middle of a drag.
export default function ScrubInputStepsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-40">
      <ScrubInput
        label="المقياس"
        defaultValue={1}
        min={0}
        max={4}
        step={0.05}
        largeStep={0.5}
        smallStep={0.01}
        fullWidth
        onValueChange={outcome} // @outcome
      />
    </div>
  );
}
