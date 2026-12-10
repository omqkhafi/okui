import { Calendar } from "@/components/okui/calendar";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function CalendarSizeSmExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      size="sm"
      className="rounded-xl border border-border p-3"
      defaultValue="2026-11-12"
    />
  );
}
