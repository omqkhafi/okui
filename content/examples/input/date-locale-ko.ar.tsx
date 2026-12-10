import { DateInput } from "@/components/okui/date-input";

export default function InputDateLocaleKoExample() {
  return (
    <DateInput aria-label="سنة ثم شهر ثم يوم بالكورية" locale="ko-KR" defaultValue="2026-11-02" />
  );
}
