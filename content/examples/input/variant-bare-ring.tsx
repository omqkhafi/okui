import { Input } from "@/components/okui/input";

export default function InputVariantBareRingExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth variant="bare" focusRing aria-label="Name" placeholder="Bare" />
    </div>
  );
}
