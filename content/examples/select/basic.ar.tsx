import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectBasicExample() {
  return (
    <Field>
      <FieldLabel>الدور</FieldLabel>
      <Select placeholder="اختر دورًا">
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="viewer">مشاهد</SelectItem>
          <SelectItem value="editor">محرر</SelectItem>
          <SelectItem value="admin">مدير</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
