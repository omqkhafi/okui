import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSizeXsFullExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        size="xs"
        aria-label="الاسم"
        placeholder="صغير جدًا"
      />
    </div>
  );
}
