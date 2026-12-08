import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";

export default function RadioGroupBasicExample() {
  return (
    <Field name="plan">
      <FieldLabel>Plan</FieldLabel>
      <RadioGroup defaultValue="pro">
        <Label>
          <RadioGroupItem value="free" />
          Free
        </Label>
        <Label>
          <RadioGroupItem value="pro" />
          Pro
        </Label>
        <Label>
          <RadioGroupItem value="team" />
          Team
        </Label>
      </RadioGroup>
    </Field>
  );
}
