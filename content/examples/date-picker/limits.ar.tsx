import { DatePicker } from "@/components/okui/date-picker";

export default function DatePickerLimitsExample() {
  return (
    <DatePicker
      min="2026-11-05"
      max="2026-11-25"
      defaultValue="2026-12-01"
      aria-label="تاريخ الوصول"
    />
  );
}
