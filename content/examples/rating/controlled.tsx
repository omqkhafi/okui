"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Rating } from "@/components/okui/rating";
import { useOutcome } from "@/docs/outcome"; // @outcome

// You own the score. Call `details.cancel()` in the callback to keep the current one; a person's
// pick and a form reset both go through it.
export default function RatingControlledExample() {
  const [value, setValue] = useState<number | null>(4);
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-3">
      <Rating
        aria-label="Rating"
        value={value}
        onValueChange={(next) => {
          setValue(next);
          outcome(next); // @outcome
        }}
        showValue="max"
      />
      <Button variant="secondary" size="sm" onClick={() => setValue(null)}>
        Clear
      </Button>
    </div>
  );
}
