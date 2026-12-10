import { Calendar } from "@/components/okui/calendar";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function CalendarDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      className="rounded-xl border border-border p-3"
      disabled
      defaultValue="2026-11-12"
    />
  );
}
