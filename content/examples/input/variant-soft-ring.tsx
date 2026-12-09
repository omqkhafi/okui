import { Input } from "@/components/okui/input";

export default function InputVariantSoftRingExample() {
  return (
    <div className="w-full max-w-xs">
      <Input variant="soft" focusRing aria-label="Name" placeholder="Soft" />
    </div>
  );
}
