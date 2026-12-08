import { Input } from "@/components/okui/input";

export default function InputTypeTelExample() {
  return (
    <div className="w-full max-w-xs">
      <Input type="tel" aria-label="الهاتف" placeholder="+966 5" />
    </div>
  );
}
