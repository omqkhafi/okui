import { Input } from "@/components/okui/input";

export default function InputTypeTextExample() {
  return (
    <div className="w-full max-w-xs">
      <Input type="text" aria-label="الاسم" placeholder="عمر" />
    </div>
  );
}
