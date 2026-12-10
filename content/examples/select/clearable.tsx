import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectClearableExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Assignee</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        clearable
        defaultValue="ines"
        placeholder="Unassigned"
      >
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
