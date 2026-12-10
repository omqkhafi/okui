import { DateInput } from "@/components/okui/date-input";

export default function InputDateLocaleArExample() {
  return (
    <DateInput aria-label="يوم ثم شهر ثم سنة بالعربية" locale="ar-EG" defaultValue="2026-11-02" />
  );
}
