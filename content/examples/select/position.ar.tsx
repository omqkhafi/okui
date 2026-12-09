import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectPositionExample() {
  return (
    <Field>
      <FieldLabel>الأولوية</FieldLabel>
      <Select defaultValue="medium">
        <SelectTrigger />
        <SelectContent side="top" align="end" sideOffset={10}>
          <SelectItem value="high">عالية</SelectItem>
          <SelectItem value="medium">متوسطة</SelectItem>
          <SelectItem value="low">منخفضة</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
