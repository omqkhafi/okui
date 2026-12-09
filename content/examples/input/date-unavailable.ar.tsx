import { DateInput } from "@/components/okui/date-input";

export default function InputDateUnavailableExample() {
  return (
    <DateInput
      aria-label="تاريخ التوصيل"
      defaultValue="2026-11-06"
      unavailable={{ weekday: [5, 6] }}
    />
  );
}
