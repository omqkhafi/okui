import { Calendar } from "@/components/okui/calendar";

const SIZES = ["sm", "default", "lg"] as const;

export default function CalendarSizesExample() {
  return (
    <div className="flex flex-wrap items-start gap-4">
      {SIZES.map((size) => (
        <Calendar
          key={size}
          size={size}
          className="rounded-xl border border-border p-3"
          defaultValue="2026-11-12"
        />
      ))}
    </div>
  );
}
