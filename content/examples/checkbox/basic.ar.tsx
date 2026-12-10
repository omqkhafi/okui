import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldLabel } from "@/components/okui/field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function CheckboxBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field name="terms" orientation="horizontal">
      <Checkbox
        onCheckedChange={outcome} // @outcome
      />
      <FieldLabel>أوافق على الشروط</FieldLabel>
    </Field>
  );
}
