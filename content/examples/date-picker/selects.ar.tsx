import { DatePicker } from "@/components/okui/date-picker";

export default function DatePickerSelectsExample() {
  return <DatePicker selects min="1920-01-01" max="2026-12-31" aria-label="تاريخ الميلاد" />;
}
