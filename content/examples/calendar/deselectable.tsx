import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

// Pressing the chosen date again clears it. Without `deselectable` it stays chosen.
export default function CalendarDeselectableExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Calendar
      onValueChange={outcome} // @outcome
      className="rounded-xl border border-border p-3"
      deselectable
      defaultValue="2026-11-12"
    />
  );
}
