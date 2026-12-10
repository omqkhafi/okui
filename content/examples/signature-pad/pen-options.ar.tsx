import { SignaturePad } from "@/components/okui/signature-pad";

// `penControls` adds the ink colors and the nib widths. The colors are theme tokens, so the pen
// follows light and dark; `colors` lists the inks to offer, named or any CSS color.
export default function SignaturePadPenExample() {
  return <SignaturePad penControls signer="نورة العتيبي" defaultPenColor="blue" />;
}
