import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TextareaSize2xlExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        onValueChange={outcome} // @outcome
        fullWidth
        size="2xl"
        aria-label="Notes"
        placeholder="2× large"
      />
    </div>
  );
}
