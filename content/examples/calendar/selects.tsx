import { Calendar } from "@/components/okui/calendar";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function CalendarSelectsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      selects
      onValueChange={outcome} // @outcome
      defaultMonth="1990-06"
      min="1920-01-01"
      max="2026-12-31"
    />
  );
}
