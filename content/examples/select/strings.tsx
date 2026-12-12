import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A string is both the value and the label.
const levels = ["Beginner", "Intermediate", "Advanced"];

export default function SelectStringsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Level</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        items={levels}
        defaultValue="Intermediate"
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
    </Field>
  );
}
