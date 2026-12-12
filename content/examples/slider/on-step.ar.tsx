"use client";

import { Slider } from "@/components/okui/slider";
import { useOutcome } from "@/docs/outcome"; // @outcome

// onStep reports each step of a drag or a key, at most every 35 ms, with where it sits from 0 to 1.
// Play a tick from it that rises toward the maximum, or tap a haptic motor.
export default function SliderOnStepExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-80 max-w-full">
      <Slider
        variant="stepped"
        aria-label="المستوى"
        defaultValue={50}
        step={5}
        onStep={({ value, ratio }) => outcome(value, `خطوة عند ${Math.round(ratio * 100)}%`)} // @outcome
      />
    </div>
  );
}
