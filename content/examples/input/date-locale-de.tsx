import { DateInput } from "@/components/okui/date-input";

export default function InputDateLocaleDeExample() {
  return (
    <DateInput aria-label="Day, month, year, in German" locale="de-DE" defaultValue="2026-11-02" />
  );
}
