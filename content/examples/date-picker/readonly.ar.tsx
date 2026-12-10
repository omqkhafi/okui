import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function DatePickerReadonlyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DatePicker
      onValueChange={outcome} // @outcome
      readOnly
      defaultValue="2026-11-02"
      aria-label="تاريخ التوقيع"
    />
  );
}
