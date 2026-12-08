import { Input } from "@/components/okui/input";

export default function InputFilledExample() {
  return (
    <div className="w-full max-w-xs">
      <Input aria-label="الاسم" defaultValue="عمر خافي" />
    </div>
  );
}
