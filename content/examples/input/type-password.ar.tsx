import { Input } from "@/components/okui/input";

export default function InputTypePasswordExample() {
  return (
    <div className="w-full max-w-xs">
      <Input type="password" aria-label="كلمة المرور" placeholder="كلمة المرور" />
    </div>
  );
}
