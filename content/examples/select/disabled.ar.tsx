import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel>دولة الفوترة</FieldLabel>
        <Select
          onValueChange={(value) => outcome(value, "select")} // @outcome
          disabled
          defaultValue="sa"
        >
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="sa">السعودية</SelectItem>
            <SelectItem value="se">السويد</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>الشحن من</FieldLabel>
        <Select
          onValueChange={(value) => outcome(value, "select 2")} // @outcome
          readOnly
          defaultValue="sa"
        >
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="sa">السعودية</SelectItem>
            <SelectItem value="se">السويد</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>الشحن إلى</FieldLabel>
        <Select
          onValueChange={(value) => outcome(value, "select 3")} // @outcome
          placeholder="اختر دولة"
        >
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
