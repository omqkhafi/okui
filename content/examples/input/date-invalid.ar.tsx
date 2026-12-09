import { DateInput } from "@/components/okui/date-input";

export default function InputDateInvalidExample() {
  return (
    <DateInput aria-label="التاريخ" defaultValue="2026-11-02" error="الحجز ممتلئ في هذا اليوم." />
  );
}
