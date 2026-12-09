import { DateInput } from "@/components/okui/date-input";

export default function InputDateLimitsExample() {
  return (
    <DateInput
      aria-label="تاريخ الوصول"
      min="2026-01-01"
      max="2026-12-31"
      defaultValue="2027-03-15"
    />
  );
}
