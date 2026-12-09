import { DateInput } from "@/components/okui/date-input";

export default function InputDateLocaleExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <DateInput aria-label="يوم ثم شهر ثم سنة" locale="en-GB" defaultValue="2026-11-02" />
      <DateInput aria-label="شهر ثم يوم ثم سنة" locale="en-US" defaultValue="2026-11-02" />
      <DateInput aria-label="سنة ثم شهر ثم يوم" locale="ja-JP" defaultValue="2026-11-02" />
    </div>
  );
}
