import { Input } from "@/components/okui/input";

export default function InputVariantSoftPlainExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth variant="soft" aria-label="الاسم" placeholder="ناعم" />
    </div>
  );
}
