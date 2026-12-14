"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Rating, createRatingController } from "@/components/okui/rating";

// A controller sets the score from anywhere, as a person would, and moves focus to the checked
// star. Create one for each rating that is mounted.
export default function RatingControllerExample() {
  const [rating] = useState(() => createRatingController());
  return (
    <div className="flex flex-col items-start gap-3">
      <Rating aria-label="Rating" defaultValue={2} controller={rating} />
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => rating.setValue(5)}>
          Five stars
        </Button>
        <Button variant="secondary" size="sm" onClick={() => rating.setValue(null)}>
          Clear
        </Button>
        <Button variant="secondary" size="sm" onClick={() => rating.focus()}>
          Focus
        </Button>
      </div>
    </div>
  );
}
