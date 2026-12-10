import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/okui/field";

// `invalid` on the Field marks the box and its label, and the error is linked to the box.
export default function CheckboxInvalidExample() {
  return (
    <Field name="terms" orientation="horizontal" invalid className="max-w-sm">
      <Checkbox />
      <FieldContent>
        <FieldLabel>I accept the terms of service</FieldLabel>
        <FieldError>You need to accept the terms to continue.</FieldError>
      </FieldContent>
    </Field>
  );
}
