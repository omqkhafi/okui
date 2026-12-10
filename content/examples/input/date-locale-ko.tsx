import { DateInput } from "@/components/okui/date-input";

export default function InputDateLocaleKoExample() {
  return (
    <DateInput aria-label="Year, month, day, in Korean" locale="ko-KR" defaultValue="2026-11-02" />
  );
}
