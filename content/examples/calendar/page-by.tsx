import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

// With `pageBy="page"` the buttons and the keys turn both months at once, so October and
// November are followed by December and January.
export default function CalendarPageByExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      className="rounded-xl border border-border p-3"
      months={2}
      pageBy="page"
      monthFormat="short"
      defaultMonth="2026-10"
      defaultValue="2026-10-16"
    />
  );
}
