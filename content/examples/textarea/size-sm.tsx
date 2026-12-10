import { Textarea } from "@/components/okui/textarea";

export default function TextareaSizeSmExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea fullWidth size="sm" aria-label="Notes" placeholder="Small" />
    </div>
  );
}
