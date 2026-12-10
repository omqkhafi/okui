import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TextareaReadOnlyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="Terms"
        readOnly
        defaultValue="You can select and copy this text, but not change it."
      />
    </div>
  );
}
