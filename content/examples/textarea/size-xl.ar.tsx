import { Textarea } from "@/components/okui/textarea";

export default function TextareaSizeXlExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth size="xl" aria-label="الملاحظات" placeholder="كبير جدًا" />
    </div>
  );
}
