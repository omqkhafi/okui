import { Calendar } from "@/components/okui/calendar";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function CalendarSizeLgExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      size="lg"
      className="rounded-xl border border-border p-3"
      defaultValue="2026-11-12"
    />
  );
}
