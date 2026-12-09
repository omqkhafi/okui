import { Textarea } from "@/components/okui/textarea";

export default function TextareaFilledExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth aria-label="الرسالة" defaultValue="شكرًا، الإصلاح يعمل عندي أيضًا." />
    </div>
  );
}
