import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";

export default function LabelRequiredExample() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="label-required" required>
        الاسم الكامل
      </Label>
      <Input fullWidth id="label-required" required autoComplete="name" />
    </div>
  );
}
