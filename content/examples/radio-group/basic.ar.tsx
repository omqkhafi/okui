import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function RadioGroupBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field name="plan">
      <FieldLabel>الباقة</FieldLabel>
      <RadioGroup
        onValueChange={outcome} // @outcome
        defaultValue="pro"
      >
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
