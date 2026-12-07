import { Textarea } from "@/components/okui/textarea";

export default function TextareaFixedExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea aria-label="Notes" autoResize={false} rows={3} placeholder="Fixed rows" />
    </div>
  );
}
