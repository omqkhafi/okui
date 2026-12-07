import { Textarea } from "@/components/okui/textarea";

export default function TextareaDisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea aria-label="Reply" disabled defaultValue="Replies are closed for this thread." />
    </div>
  );
}
