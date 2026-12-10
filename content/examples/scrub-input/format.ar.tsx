"use client";

import { ScrubInput } from "@/components/okui/scrub-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `format` takes the options of `Intl.NumberFormat`. A percent is a fraction: 0.5 is 50%. The
// number is written and read in the locale, and the value stays a plain number.
export default function ScrubInputFormatExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ScrubInput
        label="الشفافية"
        defaultValue={0.5}
        min={0}
        max={1}
        step={0.01}
        format={{ style: "percent" }}
        fullWidth
        onValueChange={outcome} // @outcome
      />
      <ScrubInput
        label="السعر"
        defaultValue={1250}
        min={0}
        step={5}
        largeStep={100}
        format={{ style: "currency", currency: "SAR" }}
        fullWidth
      />
    </div>
  );
}
