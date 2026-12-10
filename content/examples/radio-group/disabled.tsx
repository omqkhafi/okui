import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function RadioGroupDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field name="region" disabled className="max-w-sm">
      <FieldLabel>Data region</FieldLabel>
      <RadioGroup
        onValueChange={outcome} // @outcome
        defaultValue="eu"
      >
        <Label>
          <RadioGroupItem value="eu" />
          Europe
        </Label>
        <Label>
          <RadioGroupItem value="us" />
          United States
        </Label>
      </RadioGroup>
      <FieldDescription>Fixed once the workspace is created.</FieldDescription>
    </Field>
  );
}
