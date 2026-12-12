import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/okui/field";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `invalid` on the Field marks the box and its label, and the error is linked to the box.
export default function CheckboxInvalidExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field name="terms" orientation="horizontal" invalid className="max-w-sm">
      <Checkbox
        onCheckedChange={outcome} // @outcome
      />
      <FieldContent>
        <FieldLabel>I accept the terms of service</FieldLabel>
        <FieldError>You need to accept the terms to continue.</FieldError>
      </FieldContent>
    </Field>
  );
}
