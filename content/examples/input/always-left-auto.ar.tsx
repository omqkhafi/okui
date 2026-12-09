import { Input } from "@/components/okui/input";

export default function InputAlwaysLeftAutoExample() {
  return (
    <div className="flex w-80 flex-col gap-2">
      <Input type="email" aria-label="البريد الإلكتروني" placeholder="name@example.com" />
      <Input type="tel" aria-label="الهاتف" placeholder="+966 5X XXX XXXX" />
      <Input type="url" aria-label="الموقع" placeholder="https://example.com" />
    </div>
  );
}
