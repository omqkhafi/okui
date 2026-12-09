import { Input } from "@/components/okui/input";

export default function InputSizeSmFullExample() {
  return (
    <div className="w-full">
      <Input fullWidth size="sm" aria-label="الاسم" placeholder="صغير" />
    </div>
  );
}
