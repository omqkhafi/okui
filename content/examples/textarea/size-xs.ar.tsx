import { Textarea } from "@/components/okui/textarea";

export default function TextareaSizeXsExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth size="xs" aria-label="الملاحظات" placeholder="صغير جدًا" />
    </div>
  );
}
