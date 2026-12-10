import { DatePicker } from "@/components/okui/date-picker";

// `locale` sets the order of the parts, the names and the digits of the field and of the calendar.
export default function DatePickerLocaleExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <DatePicker locale="fr-FR" defaultValue="2026-11-12" aria-label="Date, French" />
      <DatePicker locale="ar-EG" defaultValue="2026-11-12" aria-label="Date, Arabic" />
    </div>
  );
}
