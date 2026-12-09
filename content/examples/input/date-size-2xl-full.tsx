import { DateInput } from "@/components/okui/date-input";

export default function InputDateSize2xlFullExample() {
  return (
    <div className="w-full">
      <DateInput fullWidth size="2xl" aria-label="Date" defaultValue="2026-11-02" />
    </div>
  );
}
