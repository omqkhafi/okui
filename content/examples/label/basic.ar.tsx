import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";

export default function LabelBasicExample() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="label-basic">البريد الإلكتروني</Label>
      <Input fullWidth id="label-basic" type="email" placeholder="name@example.com" />
    </div>
  );
}
