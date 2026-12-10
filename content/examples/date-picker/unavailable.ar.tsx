import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function DatePickerUnavailableExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <DatePicker
      onValueChange={outcome} // @outcome
      unavailable={{ weekday: [5, 6] }}
      defaultValue="2026-11-06"
      aria-label="تاريخ التوصيل"
    />
  );
}
