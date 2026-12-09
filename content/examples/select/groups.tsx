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

export default function SelectGroupsExample() {
  return (
    <Field>
      <FieldLabel>Font</FieldLabel>
      <Select placeholder="Choose a font">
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
