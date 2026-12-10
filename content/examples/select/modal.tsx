import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectModalExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Priority</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        modal
        defaultValue="medium"
      >
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="high">High</SelectItem>
          <SelectItem value="medium">Medium</SelectItem>
          <SelectItem value="low">Low</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
