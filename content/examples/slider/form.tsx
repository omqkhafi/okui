"use client";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A single thumb submits its number under name, and a range submits "start/end". A form reset
// returns each to its defaultValue.
export default function SliderFormExample() {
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
      <Field>
        <FieldLabel>Price</FieldLabel>
        <Slider name="price" defaultValue={[200, 800]} max={1000} step={10} showValue />
      </Field>
      <Field>
        <FieldLabel>Minimum rating</FieldLabel>
        <Slider name="rating" defaultValue={3} min={1} max={5} showValue />
      </Field>
      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <Button type="reset" variant="ghost">
          Reset
        </Button>
      </div>
    </form>
  );
}
