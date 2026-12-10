import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function LabelWrappingExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Label className="w-full max-w-xs flex-col items-stretch">
      Nickname
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        placeholder="Optional"
      />
    </Label>
  );
}
