import { Calendar } from "@/components/okui/calendar";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function CalendarRangeLimitsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      mode="range"
      minDays={2}
      maxDays={5}
      defaultMonth="2026-11"
    />
  );
}
