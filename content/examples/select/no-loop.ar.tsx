import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

// By default the arrow keys wrap from the last option to the first. `loop={false}` stops at the ends.
export default function SelectNoLoopExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الأولوية</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        loop={false}
        defaultValue="medium"
      >
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="low">منخفضة</SelectItem>
          <SelectItem value="medium">متوسطة</SelectItem>
          <SelectItem value="high">عالية</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
