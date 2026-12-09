import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectDisabledExample() {
  return (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel>دولة الفوترة</FieldLabel>
        <Select disabled defaultValue="sa">
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="sa">السعودية</SelectItem>
            <SelectItem value="se">السويد</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>الشحن من</FieldLabel>
        <Select readOnly defaultValue="sa">
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="sa">السعودية</SelectItem>
            <SelectItem value="se">السويد</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>الشحن إلى</FieldLabel>
        <Select placeholder="اختر دولة">
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="sa">السعودية</SelectItem>
            <SelectItem value="dk" disabled>
              الدنمارك
            </SelectItem>
            <SelectItem value="se">السويد</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}
