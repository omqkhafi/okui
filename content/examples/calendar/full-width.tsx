import { Calendar } from "@/components/okui/calendar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The calendar fills the box it is in. The seven days share the width, and their height stays.
export default function CalendarFullWidthExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-lg rounded-xl border border-border p-3">
      <Calendar
        onValueChange={outcome} // @outcome
        defaultValue="2026-11-12"
      />
    </div>
  );
}
