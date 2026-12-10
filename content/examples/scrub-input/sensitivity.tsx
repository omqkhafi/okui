"use client";

import { ScrubInput } from "@/components/okui/scrub-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `pixelsPerStep` is how far the pointer goes for one step: 8 is slow and careful, 1 is quick.
// `accelerate` lets a quick stroke go further than a slow one.
export default function ScrubInputSensitivityExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ScrubInput
        label="Slow"
        aria-label="Slow drag"
        defaultValue={0}
        pixelsPerStep={8}
        fullWidth
        onValueChange={outcome} // @outcome
      />
      <ScrubInput
        label="Quick"
        aria-label="Quick drag"
        defaultValue={0}
        pixelsPerStep={1}
        accelerate
        fullWidth
      />
    </div>
  );
}
