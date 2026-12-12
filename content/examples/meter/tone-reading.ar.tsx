import { Meter } from "@/components/okui/meter";

// A tone can be a function of the reading, so the color follows the value: green while there is
// room, amber from 70 and red from 90.
const byLevel = ({ percent }: { percent: number }) =>
  percent >= 90 ? "destructive" : percent >= 70 ? "warning" : "success";

export default function MeterToneReadingExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-5">
      {[35, 72, 94].map((value) => (
        <Meter key={value} tone={byLevel} value={value} label="المساحة المستخدمة" showValue />
      ))}
    </div>
  );
}
