import { Input } from "@/components/okui/input";

export default function InputDisabledExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth aria-label="الاسم" disabled defaultValue="مقفل" />
    </div>
  );
}
