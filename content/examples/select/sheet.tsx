import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectSheetExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Status</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        defaultValue="todo"
        presentation="sheet"
      >
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="backlog">Backlog</SelectItem>
          <SelectItem value="todo">To do</SelectItem>
          <SelectItem value="progress">In progress</SelectItem>
          <SelectItem value="review">In review</SelectItem>
          <SelectItem value="done">Done</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
