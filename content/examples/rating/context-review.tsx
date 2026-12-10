"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Rating } from "@/components/okui/rating";

// An average to read and a score to give: the first is read-only with a fractional score and the
// number of ratings behind it, the second picks half stars and sends once there is one.
export default function RatingContextReviewExample() {
  const [sent, setSent] = useState<number | null>(null);
  const [mine, setMine] = useState<number | null>(null);
  return (
    <div className="flex w-96 max-w-full flex-col gap-4 rounded-(--ok-radius-surface) border border-border p-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-medium">Ceramic pour-over set</h3>
        <Rating
          readOnly
          value={4.6}
          tone="warning"
          aria-label="Average rating"
          showValue="max"
          count={2310}
        />
      </div>
      <Field>
        <FieldLabel>Your rating</FieldLabel>
        <Rating step={0.5} tone="warning" deselectable value={mine} onValueChange={setMine} />
      </Field>
      <Button size="sm" disabled={mine === null} onClick={() => setSent(mine)}>
        Send
      </Button>
      {sent !== null ? (
        <p role="status" className="text-sm text-muted-foreground">
          Thanks, your rating was sent.
        </p>
      ) : null}
    </div>
  );
}
