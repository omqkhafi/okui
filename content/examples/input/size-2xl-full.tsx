import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSize2xlFullExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        size="2xl"
        aria-label="Name"
        placeholder="2× large"
      />
    </div>
  );
}
