import { Textarea } from "@/components/okui/textarea";

export default function TextareaDisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth aria-label="الرد" disabled defaultValue="الردود مغلقة على هذا النقاش." />
    </div>
  );
}
