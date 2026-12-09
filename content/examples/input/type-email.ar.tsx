import { Input } from "@/components/okui/input";

export default function InputTypeEmailExample() {
  return (
    <div className="w-full max-w-xs">
      <Input type="email" fullWidth aria-label="البريد الإلكتروني" placeholder="name@example.com" />
    </div>
  );
}
