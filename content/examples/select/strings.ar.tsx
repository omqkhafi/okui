import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A string is both the value and the label.
const levels = ["مبتدئ", "متوسط", "متقدم"];

export default function SelectStringsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المستوى</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        items={levels}
        defaultValue="متوسط"
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
    </Field>
  );
}
