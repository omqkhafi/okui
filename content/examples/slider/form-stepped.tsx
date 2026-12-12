"use client";

import { Button } from "@/components/okui/button";
import { Slider } from "@/components/okui/slider";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The number is submitted under name, and a reset returns it to defaultValue.
export default function SliderFormSteppedExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form
      className="flex w-80 max-w-full flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = [...new FormData(event.currentTarget)].map(
          ([name, value]) => `${name}=${value}`,
        ); // @outcome
        outcome(data.join(", "), "Submitted"); // @outcome
      }}
    >
      <Slider
        variant="stepped"
        label="Volume"
        aria-label="Volume"
        name="volume"
        defaultValue={50}
        showValue
      />
      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <Button type="reset" variant="ghost">
          Reset
        </Button>
      </div>
    </form>
  );
}
