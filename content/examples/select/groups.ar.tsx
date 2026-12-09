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
      <FieldLabel>الخط</FieldLabel>
      <Select placeholder="اختر خطًا">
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
