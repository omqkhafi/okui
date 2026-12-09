import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectModalExample() {
  return (
    <Field>
      <FieldLabel>الأولوية</FieldLabel>
      <Select modal defaultValue="medium">
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="high">عالية</SelectItem>
          <SelectItem value="medium">متوسطة</SelectItem>
          <SelectItem value="low">منخفضة</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
