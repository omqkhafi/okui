import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectPositionExample() {
  return (
    <Field>
      <FieldLabel>Priority</FieldLabel>
      <Select defaultValue="medium">
        <SelectTrigger />
        <SelectContent side="top" align="end" sideOffset={10}>
          <SelectItem value="high">High</SelectItem>
          <SelectItem value="medium">Medium</SelectItem>
          <SelectItem value="low">Low</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
