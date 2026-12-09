import { TimeInput } from "@/components/okui/date-input";

export default function InputTime24Example() {
  return (
    <div className="flex flex-col items-start gap-3">
      <TimeInput aria-label="12-hour clock" hourCycle={12} defaultValue="14:30" />
      <TimeInput aria-label="24-hour clock" hourCycle={24} defaultValue="14:30" />
    </div>
  );
}
