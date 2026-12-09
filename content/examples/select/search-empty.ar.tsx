import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";

const cities = ["الرياض", "جدة", "الدمام", "مكة المكرمة", "المدينة المنورة", "تبوك"];

// With `items` on the root, the content renders the matching rows itself.
export default function SelectSearchEmptyExample() {
  return (
    <Field>
      <FieldLabel>المدينة</FieldLabel>
      <Select items={cities} placeholder="اختر مدينة">
        <SelectTrigger />
        <SelectContent search emptyLabel="لا توجد مدينة مطابقة." />
      </Select>
    </Field>
  );
}
