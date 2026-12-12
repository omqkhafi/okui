import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TextareaAlwaysLeftExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        onValueChange={outcome} // @outcome
        fullWidth
        alwaysLeft
        aria-label="الإعدادات"
        defaultValue={`{\n  "name": "okui",\n  "rtl": true\n}`}
      />
    </div>
  );
}
