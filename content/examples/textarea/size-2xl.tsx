import { Textarea } from "@/components/okui/textarea";

export default function TextareaSize2xlExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth size="2xl" aria-label="Notes" placeholder="2× large" />
    </div>
  );
}
