import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TextareaGrowExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Textarea
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="ملاحظات"
        defaultValue={"السطر الأول\nالسطر الثاني\nالسطر الثالث\nالسطر الرابع\nالسطر الخامس"}
      />
    </div>
  );
}
