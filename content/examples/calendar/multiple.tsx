import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

export default function CalendarMultipleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      className="rounded-xl border border-border p-3"
      mode="multiple"
      defaultValue={["2026-11-04", "2026-11-11", "2026-11-18"]}
    />
  );
}
