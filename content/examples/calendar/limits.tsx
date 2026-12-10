import { Calendar } from "@/components/okui/calendar";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function CalendarLimitsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      defaultMonth="2026-11"
      min="2026-11-05"
      max="2026-11-25"
      unavailable={{ weekday: [5] }}
    />
  );
}
