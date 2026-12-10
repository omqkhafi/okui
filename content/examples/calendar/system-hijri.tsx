import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemHijriExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      calendar="hijri"
      aria-label="Hijri calendar"
      className="rounded-xl border border-border p-3"
      defaultValue="2026-11-12"
    />
  );
}
