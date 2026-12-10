import { DateInput } from "@/components/okui/date-input";

export default function InputDateLocaleDeExample() {
  return (
    <DateInput aria-label="يوم ثم شهر ثم سنة بالألمانية" locale="de-DE" defaultValue="2026-11-02" />
  );
}
