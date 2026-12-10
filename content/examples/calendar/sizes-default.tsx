import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

export default function CalendarSizeDefaultExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      size="default"
      className="rounded-xl border border-border p-3"
      defaultValue="2026-11-12"
    />
  );
}
