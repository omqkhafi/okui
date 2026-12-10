import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Each option is a horizontal Field in the group, with its control at the inline-start.
export default function RadioGroupFieldExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <RadioGroup
      onValueChange={outcome} // @outcome
      aria-label="الدفع"
      defaultValue="card"
      className="max-w-sm"
    >
      <Field orientation="horizontal">
        <RadioGroupItem value="card" />
        <FieldContent>
          <FieldLabel>بطاقة</FieldLabel>
          <FieldDescription>يُخصم اليوم.</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <RadioGroupItem value="transfer" />
        <FieldContent>
          <FieldLabel>تحويل بنكي</FieldLabel>
          <FieldDescription>يستغرق يومًا إلى يومين.</FieldDescription>
        </FieldContent>
      </Field>
    </RadioGroup>
  );
}
