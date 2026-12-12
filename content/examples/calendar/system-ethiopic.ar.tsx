import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemEthiopicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      calendar="ethiopic"
      aria-label="التقويم الإثيوبي"
      defaultValue="2026-11-12"
    />
  );
}
