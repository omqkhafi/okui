import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputVariantSoftRingExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        variant="soft"
        focusRing
        aria-label="الاسم"
        placeholder="ناعم"
      />
    </div>
  );
}
