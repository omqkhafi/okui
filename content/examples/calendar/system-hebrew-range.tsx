import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemHebrewRangeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      calendar="hebrew"
      aria-label="Hebrew calendar"
      mode="range"
      defaultValue={["2026-11-12", "2026-11-18"]}
    />
  );
}
