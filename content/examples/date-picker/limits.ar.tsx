import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function DatePickerLimitsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DatePicker
      onValueChange={outcome} // @outcome
      min="2026-11-05"
      max="2026-11-25"
      defaultValue="2026-12-01"
      aria-label="تاريخ الوصول"
    />
  );
}
