import { DatePicker } from "@/components/okui/date-picker";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `locale` sets the order of the parts, the names and the digits of the field and of the calendar.
export default function DatePickerLocaleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-3">
      <DatePicker
        onValueChange={(value) => outcome(value, "Date, French")} // @outcome
        locale="fr-FR"
        defaultValue="2026-11-12"
        aria-label="Date, French"
      />
      <DatePicker
        onValueChange={(value) => outcome(value, "Date, Arabic")} // @outcome
        locale="ar-EG"
        defaultValue="2026-11-12"
        aria-label="Date, Arabic"
      />
    </div>
  );
}
