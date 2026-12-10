import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemBuddhistExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      calendar="buddhist"
      aria-label="Buddhist calendar"
      defaultValue="2026-11-12"
    />
  );
}
