import { Calendar } from "@/components/okui/calendar";

export default function CalendarSystemPersianExample() {
  return (
    <Calendar
      calendar="persian"
      aria-label="التقويم الفارسي"
      className="rounded-xl border border-border p-3"
      defaultValue="2026-11-12"
    />
  );
}
