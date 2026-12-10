import { Textarea } from "@/components/okui/textarea";

export default function TextareaVariantOutlineExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth variant="outline" aria-label="الملاحظات" placeholder="محدّد" />
    </div>
  );
}
