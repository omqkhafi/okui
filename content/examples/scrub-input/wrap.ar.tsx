"use client";

import { ScrubInput } from "@/components/okui/scrub-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// With `wrap`, a drag or a key past 359 goes round to 0, and back. The ends are one step apart.
export default function ScrubInputWrapExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-40">
      <ScrubInput
        label="الزاوية"
        defaultValue={350}
        min={0}
        max={359}
        wrap
        unit="°"
        fullWidth
        onValueChange={outcome} // @outcome
      />
    </div>
  );
}
