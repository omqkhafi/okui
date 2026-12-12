import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Radio, RadioItem } from "@/components/okui/radio";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Each option is a horizontal Field in the group, with its control at the inline-start.
export default function RadioFieldExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Radio
      onValueChange={outcome} // @outcome
      aria-label="Payment"
      defaultValue="card"
      className="max-w-sm"
    >
      <Field orientation="horizontal">
        <RadioItem value="card" />
        <FieldContent>
          <FieldLabel>Card</FieldLabel>
          <FieldDescription>Charged today.</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <RadioItem value="transfer" />
        <FieldContent>
          <FieldLabel>Bank transfer</FieldLabel>
          <FieldDescription>Takes one to two days.</FieldDescription>
        </FieldContent>
      </Field>
    </Radio>
  );
}
