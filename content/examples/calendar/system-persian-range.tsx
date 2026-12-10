import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemPersianRangeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      calendar="persian"
      aria-label="Persian calendar"
      mode="range"
      className="rounded-xl border border-border p-3"
      defaultValue={["2026-11-12", "2026-11-18"]}
    />
  );
}
