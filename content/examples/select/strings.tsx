import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";

// A string is both the value and the label.
const levels = ["Beginner", "Intermediate", "Advanced"];

export default function SelectStringsExample() {
  return (
    <Field>
      <FieldLabel>Level</FieldLabel>
      <Select items={levels} defaultValue="Intermediate">
        <SelectTrigger />
        <SelectContent />
      </Select>
    </Field>
  );
}
