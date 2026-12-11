import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Radio, RadioItem } from "@/components/okui/radio";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Each option is a horizontal Field in the group, with its control at the inline-start.
export default function RadioFieldExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Radio
      onValueChange={outcome} // @outcome
      aria-label="الدفع"
      defaultValue="card"
      className="max-w-sm"
    >
      <Field orientation="horizontal">
        <RadioItem value="card" />
        <FieldContent>
          <FieldLabel>بطاقة</FieldLabel>
          <FieldDescription>يُخصم اليوم.</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <RadioItem value="transfer" />
        <FieldContent>
          <FieldLabel>تحويل بنكي</FieldLabel>
          <FieldDescription>يستغرق يومًا إلى يومين.</FieldDescription>
        </FieldContent>
      </Field>
    </Radio>
  );
}
