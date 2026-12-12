import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function LabelDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="label-disabled" data-disabled="">
        معرّف الحساب
      </Label>
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        id="label-disabled"
        disabled
        defaultValue="OK-2041"
      />
    </div>
  );
}
