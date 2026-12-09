import { Input } from "@/components/okui/input";

export default function InputAlwaysLeftAutoExample() {
  return (
    <div className="flex w-80 flex-col gap-2">
      <Input type="email" aria-label="Email" placeholder="name@example.com" />
      <Input type="tel" aria-label="Phone" placeholder="+966 5X XXX XXXX" />
      <Input type="url" aria-label="Website" placeholder="https://example.com" />
    </div>
  );
}
