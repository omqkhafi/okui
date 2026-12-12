import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSizeXlFullExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        size="xl"
        aria-label="Name"
        placeholder="Extra large"
      />
    </div>
  );
}
