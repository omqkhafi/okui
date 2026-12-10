import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function DatePickerInvalidExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DatePicker
      onValueChange={outcome} // @outcome
      defaultValue="2026-11-02"
      error="The booking is full on this day."
      aria-label="Date"
    />
  );
}
