import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function CheckboxDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field name="export" orientation="horizontal" disabled className="max-w-sm">
      <Checkbox
        onCheckedChange={outcome} // @outcome
      />
      <FieldContent>
        <FieldLabel>Export my data</FieldLabel>
        <FieldDescription>Turned off until you verify your email.</FieldDescription>
      </FieldContent>
    </Field>
  );
}
