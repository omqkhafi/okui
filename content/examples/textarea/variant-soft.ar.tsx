import { Textarea } from "@/components/okui/textarea";

export default function TextareaVariantSoftExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth variant="soft" aria-label="الملاحظات" placeholder="ناعم" />
    </div>
  );
}
