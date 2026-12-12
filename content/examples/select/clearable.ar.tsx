import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectClearableExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المسؤول</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        clearable
        defaultValue="ines"
        placeholder="غير مُسند"
      >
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
