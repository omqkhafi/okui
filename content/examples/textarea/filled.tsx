import { Textarea } from "@/components/okui/textarea";

export default function TextareaFilledExample() {
  return (
    <div className="w-full max-w-sm">
      <Textarea
        fullWidth
        aria-label="Message"
        defaultValue="Thanks, the fix works on my side too."
      />
    </div>
  );
}
