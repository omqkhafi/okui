import { DateInput } from "@/components/okui/date-input";

export default function InputDateTimeExample() {
  return (
    <DateInput aria-label="موعد المغادرة" granularity="minute" defaultValue="2026-11-02T14:30" />
  );
}
