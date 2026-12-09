import { Input } from "@/components/okui/input";

export default function InputVariantSoftRingExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth variant="soft" focusRing aria-label="الاسم" placeholder="ناعم" />
    </div>
  );
}
