import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectModalExample() {
  return (
    <Field>
      <FieldLabel>Priority</FieldLabel>
      <Select modal defaultValue="medium">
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
