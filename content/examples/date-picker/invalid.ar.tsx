import { DatePicker } from "@/components/okui/date-picker";

export default function DatePickerInvalidExample() {
  return (
    <DatePicker defaultValue="2026-11-02" error="الحجز ممتلئ في هذا اليوم." aria-label="التاريخ" />
  );
}
