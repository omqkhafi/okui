import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TextareaFixedExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="ملاحظات"
        autoResize={false}
        rows={3}
        placeholder="عدد صفوف ثابت"
      />
    </div>
  );
}
