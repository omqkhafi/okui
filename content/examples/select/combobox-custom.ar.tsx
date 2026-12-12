import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent } from "@/components/okui/select";
import { SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const titles = ["مصمم", "مهندس", "مدير منتج", "باحث"];

// The text becomes the value when it matches nothing, on Enter with nothing highlighted or when the
// field loses focus. It does not add an item to the list.
export default function SelectComboboxCustomExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المسمى الوظيفي</FieldLabel>
      <Select
        combobox
        allowCustomValue
        items={titles}
        placeholder="اكتب أو اختر مسمى"
        onValueChange={outcome} // @outcome
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
      <FieldDescription>اكتب مسمى غير مقترح واضغط Enter.</FieldDescription>
    </Field>
  );
}
