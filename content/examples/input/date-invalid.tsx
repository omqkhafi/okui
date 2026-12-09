import { DateInput } from "@/components/okui/date-input";

export default function InputDateInvalidExample() {
  return (
    <DateInput
      aria-label="Date"
      defaultValue="2026-11-02"
      error="The booking is full on this day."
    />
  );
}
