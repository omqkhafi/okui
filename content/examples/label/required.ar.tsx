import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function LabelRequiredExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="label-required" required>
        الاسم الكامل
      </Label>
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        id="label-required"
        required
        autoComplete="name"
      />
    </div>
  );
}
