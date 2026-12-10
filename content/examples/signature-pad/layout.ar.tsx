import { SignaturePad } from "@/components/okui/signature-pad";

// The pad fills its container up to `size` (20, 32 or 44 rem, or `full`) and keeps its ratio, so the
// height follows the width. `aspectRatio` is width over height. Strokes scale with the pad, so a
// signature drawn on a phone fills a desktop pad the same way. For a fixed size, give it a width
// class.
export default function SignaturePadLayoutExample() {
  return (
    <div className="flex w-full flex-col gap-4">
      <SignaturePad size="sm" aspectRatio={3} baseline={false} placeholder="الأحرف الأولى" />
      <SignaturePad size="lg" aspectRatio={4} signer="نورة العتيبي" />
      <SignaturePad className="w-60" size="sm" aspectRatio={2} controls={false} />
    </div>
  );
}
