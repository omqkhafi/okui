import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectPositionExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الأولوية</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        defaultValue="medium"
      >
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
