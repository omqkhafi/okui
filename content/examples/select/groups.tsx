import { Field, FieldLabel } from "@/components/okui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
} from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectGroupsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Font</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        placeholder="Choose a font"
      >
        <SelectTrigger />
        <SelectContent>
          <SelectGroup>
            <SelectGroupLabel>Text</SelectGroupLabel>
            <SelectItem value="sans">Sans serif</SelectItem>
            <SelectItem value="serif">Serif</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectGroupLabel>Code</SelectGroupLabel>
            <SelectItem value="mono">Monospace</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}
