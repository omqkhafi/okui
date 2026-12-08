import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldLabel } from "@/components/okui/field";

export default function CheckboxBasicExample() {
  return (
    <Field name="terms" orientation="horizontal">
      <Checkbox />
      <FieldLabel>Accept the terms</FieldLabel>
    </Field>
  );
}
