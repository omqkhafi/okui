import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";

export default function LabelWrappingExample() {
  return (
    <Label className="w-full max-w-xs flex-col items-stretch">
      Nickname
      <Input fullWidth placeholder="Optional" />
    </Label>
  );
}
