import { Textarea } from "@/components/okui/textarea";

export default function TextareaGrowExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        fullWidth
        aria-label="Notes"
        defaultValue={"Line one\nLine two\nLine three\nLine four\nLine five"}
      />
    </div>
  );
}
