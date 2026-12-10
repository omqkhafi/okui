import { Textarea } from "@/components/okui/textarea";

export default function TextareaSizeDefaultExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth size="default" aria-label="الملاحظات" placeholder="افتراضي" />
    </div>
  );
}
