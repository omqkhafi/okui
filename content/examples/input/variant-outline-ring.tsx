import { Input } from "@/components/okui/input";

export default function InputVariantOutlineRingExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth variant="outline" focusRing aria-label="Name" placeholder="Outline" />
    </div>
  );
}
