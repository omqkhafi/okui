import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";

export default function LabelDisabledExample() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="label-disabled" data-disabled="">
        Account ID
      </Label>
      <Input fullWidth id="label-disabled" disabled defaultValue="OK-2041" />
    </div>
  );
}
