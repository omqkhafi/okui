import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";

export default function RadioGroupBasicExample() {
  return (
    <Field name="plan">
      <FieldLabel>الباقة</FieldLabel>
      <RadioGroup defaultValue="pro">
        <Label>
          <RadioGroupItem value="free" />
          مجانية
        </Label>
        <Label>
          <RadioGroupItem value="pro" />
          احترافية
        </Label>
        <Label>
          <RadioGroupItem value="team" />
          فريق
        </Label>
      </RadioGroup>
    </Field>
  );
}
