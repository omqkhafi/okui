import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputVariantBareLineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        variant="bare"
        focusLine
        aria-label="الاسم"
        placeholder="مجرد"
      />
    </div>
  );
}
