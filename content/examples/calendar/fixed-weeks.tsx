import { Calendar } from "@/components/okui/calendar";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function CalendarFixedWeeksExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      fixedWeeks
      showOutsideDays
      defaultMonth="2026-11"
    />
  );
}
