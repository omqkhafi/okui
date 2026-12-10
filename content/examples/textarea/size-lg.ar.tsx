import { Textarea } from "@/components/okui/textarea";

export default function TextareaSizeLgExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth size="lg" aria-label="الملاحظات" placeholder="كبير" />
    </div>
  );
}
