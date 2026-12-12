import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function DatePickerSelectsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DatePicker
      onValueChange={outcome} // @outcome
      min="1920-01-01"
      max="2026-12-31"
      aria-label="تاريخ الميلاد"
    />
  );
}
