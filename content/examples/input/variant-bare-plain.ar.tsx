import { Input } from "@/components/okui/input";

export default function InputVariantBarePlainExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth variant="bare" aria-label="الاسم" placeholder="مجرد" />
    </div>
  );
}
