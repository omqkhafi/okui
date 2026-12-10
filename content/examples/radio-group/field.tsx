import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Each option is a horizontal Field in the group, with its control at the inline-start.
export default function RadioGroupFieldExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <RadioGroup
      onValueChange={outcome} // @outcome
      aria-label="Payment"
      defaultValue="card"
      className="max-w-sm"
    >
      <Field orientation="horizontal">
        <RadioGroupItem value="card" />
        <FieldContent>
          <FieldLabel>Card</FieldLabel>
          <FieldDescription>Charged today.</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <RadioGroupItem value="transfer" />
        <FieldContent>
          <FieldLabel>Bank transfer</FieldLabel>
          <FieldDescription>Takes one to two days.</FieldDescription>
        </FieldContent>
      </Field>
    </RadioGroup>
  );
}
