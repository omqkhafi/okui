"use client";

import { ScrubInput } from "@/components/okui/scrub-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `scrubArea="field"` takes a drag from anywhere on the field. A click still focuses it to type.
export default function ScrubInputAreaExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ScrubInput
        label="Label"
        aria-label="Opacity on the label"
        defaultValue={80}
        min={0}
        max={100}
        unit="%"
        fullWidth
        onValueCommit={outcome} // @outcome
      />
      <ScrubInput
        scrubArea="field"
        label="Field"
        aria-label="Opacity on the whole field"
        defaultValue={80}
        min={0}
        max={100}
        unit="%"
        fullWidth
      />
    </div>
  );
}
