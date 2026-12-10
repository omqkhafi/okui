import { DateInput } from "@/components/okui/date-input";

export default function InputDateLocaleArExample() {
  return (
    <DateInput aria-label="Day, month, year, in Arabic" locale="ar-EG" defaultValue="2026-11-02" />
  );
}
