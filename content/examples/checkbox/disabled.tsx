import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";

export default function CheckboxDisabledExample() {
  return (
    <Field name="export" orientation="horizontal" disabled className="max-w-sm">
      <Checkbox />
      <FieldContent>
        <FieldLabel>Export my data</FieldLabel>
        <FieldDescription>Turned off until you verify your email.</FieldDescription>
      </FieldContent>
    </Field>
  );
}
