import { Field, FieldError, FieldLabel } from "@/components/okui/field";
import { Rating } from "@/components/okui/rating";

// `invalid` on the Field marks the rating, whose empty stars turn to the destructive color, and
// links the error to it.
export default function RatingInvalidExample() {
  return (
    <Field name="stay" invalid>
      <FieldLabel>Rate your stay</FieldLabel>
      <Rating />
      <FieldError>Choose a score to continue.</FieldError>
    </Field>
  );
}
