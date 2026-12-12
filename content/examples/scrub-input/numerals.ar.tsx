"use client";

import { ScrubInput } from "@/components/okui/scrub-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Digits are Western in both languages. `numerals="arabic"` writes ٠ to ٩, and typing takes either.
export default function ScrubInputNumeralsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ScrubInput
        label="غربية"
        aria-label="أرقام غربية"
        defaultValue={1234}
        fullWidth
        onValueChange={outcome} // @outcome
      />
      <ScrubInput
        label="شرقية"
        aria-label="أرقام شرقية"
        defaultValue={1234}
        numerals="arabic"
        fullWidth
      />
    </div>
  );
}
