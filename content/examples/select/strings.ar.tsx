import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";

// A string is both the value and the label.
const levels = ["مبتدئ", "متوسط", "متقدم"];

export default function SelectStringsExample() {
  return (
    <Field>
      <FieldLabel>المستوى</FieldLabel>
      <Select items={levels} defaultValue="متوسط">
        <SelectTrigger />
        <SelectContent />
      </Select>
    </Field>
  );
}
