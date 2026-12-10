import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectSheetExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الحالة</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        defaultValue="todo"
        presentation="sheet"
      >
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
