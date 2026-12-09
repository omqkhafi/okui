import { Input } from "@/components/okui/input";

export default function InputVariantOutlineRingExample() {
  return (
    <div className="w-full max-w-xs">
      <Input variant="outline" focusRing aria-label="Name" placeholder="Outline" />
    </div>
  );
}
