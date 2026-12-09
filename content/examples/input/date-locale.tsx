import { DateInput } from "@/components/okui/date-input";

export default function InputDateLocaleExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <DateInput aria-label="Day, month, year" locale="en-GB" defaultValue="2026-11-02" />
      <DateInput aria-label="Month, day, year" locale="en-US" defaultValue="2026-11-02" />
      <DateInput aria-label="Year, month, day" locale="ja-JP" defaultValue="2026-11-02" />
    </div>
  );
}
