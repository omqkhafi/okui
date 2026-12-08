import { Button } from "@/components/okui/button";
import { Input } from "@/components/okui/input";

export default function InputSizeButtonExample() {
  return (
    <div className="flex w-full max-w-sm items-center gap-2">
      <Input aria-label="رمز القسيمة" placeholder="رمز القسيمة" />
      <Button variant="outline">تطبيق</Button>
    </div>
  );
}
