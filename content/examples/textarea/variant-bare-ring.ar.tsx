import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TextareaVariantBareRingExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        onValueChange={outcome} // @outcome
        fullWidth
        variant="bare"
        focusRing
        aria-label="الملاحظات"
        placeholder="مجرّد"
      />
    </div>
  );
}
