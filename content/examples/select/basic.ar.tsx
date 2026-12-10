import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الدور</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        placeholder="اختر دورًا"
      >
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
