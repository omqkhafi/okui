import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TextareaSizeXsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        onValueChange={outcome} // @outcome
        fullWidth
        size="xs"
        aria-label="الملاحظات"
        placeholder="صغير جدًا"
      />
    </div>
  );
}
