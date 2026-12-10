import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSizeSmFullExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        size="sm"
        aria-label="الاسم"
        placeholder="صغير"
      />
    </div>
  );
}
