import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TextareaVariantBareLineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        onValueChange={outcome} // @outcome
        fullWidth
        variant="bare"
        focusLine
        aria-label="الملاحظات"
        placeholder="مجرّد"
      />
    </div>
  );
}
