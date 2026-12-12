import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function LabelBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="label-basic">البريد الإلكتروني</Label>
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        id="label-basic"
        type="email"
        placeholder="name@example.com"
      />
    </div>
  );
}
