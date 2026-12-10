import { Calendar } from "@/components/okui/calendar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// With `fullWidth` off the calendar is as wide as its days, whatever box it is in.
export default function CalendarFitWidthExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      fullWidth={false}
      className="rounded-xl border border-border p-3"
      defaultValue="2026-11-12"
    />
  );
}
