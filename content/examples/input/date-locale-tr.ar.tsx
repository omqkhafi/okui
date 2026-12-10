import { DateInput } from "@/components/okui/date-input";

export default function InputDateLocaleTrExample() {
  return (
    <DateInput aria-label="يوم ثم شهر ثم سنة بالتركية" locale="tr-TR" defaultValue="2026-11-02" />
  );
}
