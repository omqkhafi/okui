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
      <FieldLabel>الخط</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        placeholder="اختر خطًا"
      >
        <SelectTrigger />
        <SelectContent>
          <SelectGroup>
            <SelectGroupLabel>نص</SelectGroupLabel>
            <SelectItem value="sans">بلا زوائد</SelectItem>
            <SelectItem value="serif">بزوائد</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectGroupLabel>برمجة</SelectGroupLabel>
            <SelectItem value="mono">أحادي المسافة</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}
