import { DatePicker } from "@/components/okui/date-picker";

export default function DatePickerUnavailableExample() {
  return (
    <DatePicker
      unavailable={{ weekday: [5, 6] }}
      defaultValue="2026-11-06"
      aria-label="تاريخ التوصيل"
    />
  );
}
