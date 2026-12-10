import { DateInput } from "@/components/okui/date-input";

export default function InputDateLocaleTrExample() {
  return (
    <DateInput aria-label="Day, month, year, in Turkish" locale="tr-TR" defaultValue="2026-11-02" />
  );
}
