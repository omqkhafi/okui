import { TimeInput } from "@/components/okui/date-input";

export default function InputTime24Example() {
  return (
    <div className="flex flex-col items-start gap-3">
      <TimeInput aria-label="نظام 12 ساعة" hourCycle={12} defaultValue="14:30" />
      <TimeInput aria-label="نظام 24 ساعة" hourCycle={24} defaultValue="14:30" />
    </div>
  );
}
