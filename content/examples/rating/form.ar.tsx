"use client";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Rating } from "@/components/okui/rating";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Each star holds a native radio, so the score submits under `name`. `required` blocks the
// submission until there is one, and a reset returns to `defaultValue`.
export default function RatingFormExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form
      className="flex w-80 max-w-full flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        outcome(Object.fromEntries(new FormData(event.currentTarget))); // @outcome
      }}
    >
      <Field>
        <FieldLabel>قيّم إقامتك</FieldLabel>
        <Rating name="stay" required step={0.5} />
      </Field>
      <Field>
        <FieldLabel>الخدمة</FieldLabel>
        <Rating name="service" defaultValue={4} />
      </Field>
      <div className="flex gap-2">
        <Button type="submit">إرسال التقييم</Button>
        <Button type="reset" variant="ghost">
          إعادة ضبط
        </Button>
      </div>
    </form>
  );
}
