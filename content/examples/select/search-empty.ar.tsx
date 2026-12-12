import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const cities = ["الرياض", "جدة", "الدمام", "مكة المكرمة", "المدينة المنورة", "تبوك"];

// With `items` on the root, the content renders the matching rows itself.
export default function SelectSearchEmptyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المدينة</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        items={cities}
        placeholder="اختر مدينة"
      >
        <SelectTrigger />
        <SelectContent search emptyLabel="لا توجد مدينة مطابقة." />
      </Select>
    </Field>
  );
}
