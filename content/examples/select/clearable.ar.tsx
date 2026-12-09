import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectClearableExample() {
  return (
    <Field>
      <FieldLabel>المسؤول</FieldLabel>
      <Select clearable defaultValue="ines" placeholder="غير مُسند">
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="hollis">سلمان العتيبي</SelectItem>
          <SelectItem value="ines">نورة القحطاني</SelectItem>
          <SelectItem value="kofi">خالد الشمري</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
