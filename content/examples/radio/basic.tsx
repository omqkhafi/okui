import { Radio, RadioItem } from "@/components/okui/radio";
import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function RadioBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field name="plan">
      <FieldLabel>Plan</FieldLabel>
      <Radio
        onValueChange={outcome} // @outcome
        defaultValue="pro"
      >
        <Label>
          <RadioItem value="free" />
          Free
        </Label>
        <Label>
          <RadioItem value="pro" />
          Pro
        </Label>
        <Label>
          <RadioItem value="team" />
          Team
        </Label>
      </Radio>
    </Field>
  );
}
