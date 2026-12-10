import { Textarea } from "@/components/okui/textarea";

export default function TextareaVariantBareExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth variant="bare" aria-label="الملاحظات" placeholder="مجرّد" />
    </div>
  );
}
