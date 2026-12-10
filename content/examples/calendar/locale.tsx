import { useOutcome } from "@/docs/outcome"; // @outcome
import { Calendar } from "@/components/okui/calendar";

// The names, the digits and the first day of the week come from `locale`. Without it the calendar
// reads the language of the page.
export default function CalendarLocaleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="grid w-full max-w-2xl items-start gap-4 sm:grid-cols-2">
      <Calendar
        onValueChange={outcome} // @outcome
        className="rounded-xl border border-border p-3"
        locale="fr-FR"
        defaultMonth="2026-11"
        defaultValue="2026-11-12"
      />
      <Calendar
        className="rounded-xl border border-border p-3"
        locale="ar-EG"
        defaultMonth="2026-11"
        defaultValue="2026-11-12"
      />
    </div>
  );
}
