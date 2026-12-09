import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectClearableExample() {
  return (
    <Field>
      <FieldLabel>Assignee</FieldLabel>
      <Select clearable defaultValue="ines" placeholder="Unassigned">
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="hollis">Hollis Grant</SelectItem>
          <SelectItem value="ines">Inès Moreau</SelectItem>
          <SelectItem value="kofi">Kofi Mensah</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
