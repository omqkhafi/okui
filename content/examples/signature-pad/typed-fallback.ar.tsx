import { SignaturePad } from "@/components/okui/signature-pad";

// A drawing needs a pointer, so a person who cannot draw needs another way. `typedFallback` offers
// to type a name, set in a handwriting face, and it counts as the signature for `required`, the
// form value and the exports.
export default function SignaturePadTypedExample() {
  return <SignaturePad typedFallback name="signature" signer="نورة العتيبي" />;
}
