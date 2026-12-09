import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectSheetExample() {
  return (
    <Field>
      <FieldLabel>الحالة</FieldLabel>
      <Select defaultValue="todo" presentation="sheet">
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="backlog">قائمة الانتظار</SelectItem>
          <SelectItem value="todo">للتنفيذ</SelectItem>
          <SelectItem value="progress">قيد التنفيذ</SelectItem>
          <SelectItem value="review">قيد المراجعة</SelectItem>
          <SelectItem value="done">منجز</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
