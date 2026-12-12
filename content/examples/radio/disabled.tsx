import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { Radio, RadioItem } from "@/components/okui/radio";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function RadioDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field name="region" disabled className="max-w-sm">
      <FieldLabel>Data region</FieldLabel>
      <Radio
        onValueChange={outcome} // @outcome
        defaultValue="eu"
      >
        <Label>
          <RadioItem value="eu" />
          Europe
        </Label>
        <Label>
          <RadioItem value="us" />
          United States
        </Label>
      </Radio>
      <FieldDescription>Fixed once the workspace is created.</FieldDescription>
    </Field>
  );
}
