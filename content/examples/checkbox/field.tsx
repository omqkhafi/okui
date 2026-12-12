import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Horizontal puts the control first, so it sits at the inline-start in either direction.
export default function CheckboxFieldExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field name="updates" orientation="horizontal" className="max-w-sm">
      <Checkbox
        onCheckedChange={outcome} // @outcome
        defaultChecked
      />
      <FieldContent>
        <FieldLabel>Product updates</FieldLabel>
        <FieldDescription>Occasional news about new releases.</FieldDescription>
      </FieldContent>
    </Field>
  );
}
