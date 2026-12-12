import { SignaturePad } from "@/components/okui/signature-pad";

// The pad takes a mouse, a finger or a pen. The line thickens where the hand slows and thins where
// it speeds up. Focus the pad and press Control or Command Z to undo, Shift with it to redo, and
// Delete to clear.
export default function SignaturePadOverviewExample() {
  return <SignaturePad signer="Ada Lovelace" />;
}
