import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Focus stays on the field while the list is open, as in a native select. The field points at the
// highlighted option instead of handing focus to it.
export default function SelectVirtualFocusExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المنطقة الزمنية</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        virtualFocus
        placeholder="اختر منطقة زمنية"
      >
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="utc">التوقيت العالمي</SelectItem>
          <SelectItem value="cet">توقيت وسط أوروبا</SelectItem>
          <SelectItem value="ast">توقيت الجزيرة العربية</SelectItem>
          <SelectItem value="jst">توقيت اليابان</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
