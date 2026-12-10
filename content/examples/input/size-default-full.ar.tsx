import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSizeDefaultFullExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="الاسم"
        placeholder="الافتراضي"
      />
    </div>
  );
}
